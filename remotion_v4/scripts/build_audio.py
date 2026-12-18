import asyncio
import json
import subprocess
from pathlib import Path
import edge_tts

ROOT = Path(".")
STORYBOARD_PATH = ROOT / "src/data/storyboard.json"
TIMINGS_PATH = ROOT / "src/data/wordTimings.json"
AUDIO_DIR = ROOT / "public/audio"
SFX_DIR = AUDIO_DIR / "sfx"
TEMP_DIR = AUDIO_DIR / "tmp_parts"

AUDIO_DIR.mkdir(parents=True, exist_ok=True)
SFX_DIR.mkdir(parents=True, exist_ok=True)
TEMP_DIR.mkdir(parents=True, exist_ok=True)

PAUSE_SEC = 0.22
TAIL_PAD_SEC = 0.55

def run_cmd(cmd):
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

def get_duration(path: Path) -> float:
    out = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", str(path)
    ]).decode().strip()
    return float(out)

async def synth_scene(text: str, voice: str, out_mp3: Path):
    words = []
    try:
        comm = edge_tts.Communicate(text, voice, rate="-4%", boundary="WordBoundary")
    except TypeError:
        comm = edge_tts.Communicate(text, voice, rate="-4%")

    with open(out_mp3, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                words.append({
                    "word": chunk["text"],
                    "start": round(chunk["offset"] / 10_000_000, 3),
                    "end": round((chunk["offset"] + chunk["duration"]) / 10_000_000, 3),
                })

    dur = get_duration(out_mp3)
    if not words:
        tokens = text.split()
        step = dur / max(len(tokens), 1)
        for i, tok in enumerate(tokens):
            words.append({
                "word": tok,
                "start": round(i * step, 3),
                "end": round((i + 1) * step, 3),
            })
    return dur, words

def synthesize_sfx_and_pad(total_sec: float):
    run_cmd([
        "ffmpeg", "-y", "-f", "lavfi", "-i", "anoisesrc=d=0.45:c=pink:a=0.35",
        "-af", "bandpass=f=520:w=380,afade=t=in:st=0:d=0.16,afade=t=out:st=0.22:d=0.23,volume=0.50",
        str(SFX_DIR / "whoosh_soft.wav")
    ])
    run_cmd([
        "ffmpeg", "-y", "-f", "lavfi", "-i", "sine=f=430:d=0.09",
        "-af", "afade=t=in:st=0:d=0.01,afade=t=out:st=0.02:d=0.07,volume=0.34",
        str(SFX_DIR / "pop_subtle.wav")
    ])
    run_cmd([
        "ffmpeg", "-y",
        "-f", "lavfi", "-i", "sine=f=880:d=0.65",
        "-f", "lavfi", "-i", "sine=f=1318.5:d=0.65",
        "-filter_complex", "[0:a][1:a]amix=inputs=2:duration=first,afade=t=in:st=0:d=0.02,afade=t=out:st=0.08:d=0.57,volume=0.26",
        str(SFX_DIR / "chime_gold.wav")
    ])
    run_cmd([
        "ffmpeg", "-y", "-f", "lavfi", "-i", "sine=f=1080:d=0.045",
        "-af", "afade=t=out:st=0.01:d=0.035,volume=0.26",
        str(SFX_DIR / "counter_tick.wav")
    ])
    fade_out_start = max(total_sec - 1.4, 0.5)
    run_cmd([
        "ffmpeg", "-y",
        "-f", "lavfi", "-i", f"sine=f=110:d={total_sec:.2f}",
        "-f", "lavfi", "-i", f"sine=f=164.81:d={total_sec:.2f}",
        "-f", "lavfi", "-i", f"sine=f=220:d={total_sec:.2f}",
        "-filter_complex",
        f"[0:a][1:a][2:a]amix=inputs=3:duration=first,lowpass=f=360,afade=t=in:st=0:d=1.2,afade=t=out:st={fade_out_start:.2f}:d=1.4,volume=0.14",
        "-b:a", "192k", str(AUDIO_DIR / "ambient_pad.mp3")
    ])

async def main():
    sb = json.loads(STORYBOARD_PATH.read_text(encoding="utf-8"))
    voice = sb["meta"].get("voice", "en-US-AndrewNeural")

    pause_wav = TEMP_DIR / "pause.wav"
    run_cmd([
        "ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo",
        "-t", str(PAUSE_SEC), str(pause_wav)
    ])

    cursor = 0.0
    all_words = []
    concat_entries = []

    for idx, scene in enumerate(sb["scenes"]):
        part_mp3 = TEMP_DIR / f"{scene['id']}.mp3"
        part_wav = TEMP_DIR / f"{scene['id']}.wav"
        dur, words = await synth_scene(scene["captionText"], voice, part_mp3)
        run_cmd(["ffmpeg", "-y", "-i", str(part_mp3), "-ar", "44100", "-ac", "2", str(part_wav)])

        scene["startSec"] = round(cursor, 3)
        for w in words:
            all_words.append({
                "sceneId": scene["id"],
                "word": w["word"],
                "start": round(cursor + w["start"], 3),
                "end": round(cursor + w["end"], 3),
            })

        cursor += dur
        concat_entries.append(f"file '{part_wav.resolve()}'")

        if idx < len(sb["scenes"]) - 1:
            cursor += PAUSE_SEC
            concat_entries.append(f"file '{pause_wav.resolve()}'")
            scene["endSec"] = round(cursor, 3)
        else:
            cursor += TAIL_PAD_SEC
            tail_wav = TEMP_DIR / "tail.wav"
            run_cmd([
                "ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo",
                "-t", str(TAIL_PAD_SEC), str(tail_wav)
            ])
            concat_entries.append(f"file '{tail_wav.resolve()}'")
            scene["endSec"] = round(cursor, 3)

    total_sec = round(cursor, 2)
    sb["meta"]["durationInSeconds"] = total_sec
    STORYBOARD_PATH.write_text(json.dumps(sb, indent=2), encoding="utf-8")
    TIMINGS_PATH.write_text(json.dumps(all_words, indent=2), encoding="utf-8")

    concat_list = TEMP_DIR / "concat.txt"
    concat_list.write_text("\n".join(concat_entries) + "\n", encoding="utf-8")

    vo_path = AUDIO_DIR / "voiceover.mp3"
    run_cmd([
        "ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(concat_list),
        "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-b:a", "192k", str(vo_path)
    ])

    synthesize_sfx_and_pad(total_sec)

    inputs = ["-i", str(vo_path), "-i", str(AUDIO_DIR / "ambient_pad.mp3")]
    filter_parts = [
        "[0:a]volume=1.0[vo]",
        "[1:a]volume=1.0[pad]"
    ]
    mix_labels = ["[vo]", "[pad]"]
    input_idx = 2

    for scene in sb["scenes"]:
        sfx_key = scene.get("sfx", "none")
        sfx_file = SFX_DIR / f"{sfx_key}.wav"
        if sfx_key != "none" and sfx_file.exists():
            delay_ms = int(round(scene["startSec"] * 1000))
            inputs += ["-i", str(sfx_file)]
            lbl = f"[s{input_idx}]"
            filter_parts.append(f"[{input_idx}:a]adelay={delay_ms}|{delay_ms},volume=0.85{lbl}")
            mix_labels.append(lbl)
            input_idx += 1

    filter_parts.append(
        f"{''.join(mix_labels)}amix=inputs={len(mix_labels)}:duration=first:normalize=0,alimiter=limit=0.95[out]"
    )
    run_cmd([
        "ffmpeg", "-y", *inputs,
        "-filter_complex", ";".join(filter_parts),
        "-map", "[out]", "-b:a", "192k", str(AUDIO_DIR / "master_mix.mp3")
    ])
    print(f"Audio ready! Total duration: {total_sec}s ({int(round(total_sec * sb['meta']['fps']))} frames)")

if __name__ == "__main__":
    asyncio.run(main())
