import asyncio
import json
import os
import subprocess
import edge_tts
import imageio_ffmpeg

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()

os.makedirs("public/audio", exist_ok=True)
os.makedirs("src/data", exist_ok=True)

SCRIPT = (
    "Technology never walks. It leaps. "
    "For ten thousand years, progress moved slowly, from stone wheels to printing presses to steam engines. "
    "Then silicon changed the math. Computing power multiplied by a million times in a single lifetime. "
    "Every layer stacked on the last: silicon, transistors, the internet, and now neural intelligence. "
    "The telephone took seventy five years to reach one hundred million people. AI did it in just two months. "
    "Now billions of signals connect in real time, learning and building faster every second. "
    "First, humans built tools. Now, tools think."
)

VOICE = "en-US-AndrewNeural"


async def generate_voice_and_captions():
    try:
        communicate = edge_tts.Communicate(
            SCRIPT, VOICE, rate="+4%", boundary="WordBoundary"
        )
    except TypeError:
        communicate = edge_tts.Communicate(SCRIPT, VOICE, rate="+4%")

    words = []
    with open("public/audio/voiceover.mp3", "wb") as audio_file:
        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                audio_file.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                start_sec = chunk["offset"] / 10_000_000
                dur_sec = chunk["duration"] / 10_000_000
                words.append(
                    {
                        "word": chunk["text"],
                        "start": round(start_sec, 3),
                        "end": round(start_sec + max(dur_sec, 0.12), 3),
                    }
                )

    if not words:
        tokens = SCRIPT.split()
        step = 28.5 / max(len(tokens), 1)
        for idx, tok in enumerate(tokens):
            words.append(
                {
                    "word": tok,
                    "start": round(0.3 + idx * step, 3),
                    "end": round(0.3 + (idx + 0.9) * step, 3),
                }
            )

    with open("src/data/captions.json", "w", encoding="utf-8") as f:
        json.dump(words, f, indent=2)
    print(f"Saved voiceover.mp3 and {len(words)} word timings.")


def run_ffmpeg(args):
    subprocess.run([FFMPEG, "-y", "-loglevel", "error", *args], check=True)


def generate_sfx():
    run_ffmpeg(
        [
            "-f", "lavfi",
            "-i", "anoisesrc=d=32:c=pink:a=0.08",
            "-f", "lavfi",
            "-i", "sine=f=55:d=32",
            "-f", "lavfi",
            "-i", "sine=f=110.5:d=32",
            "-filter_complex",
            "[0:a]lowpass=f=220,volume=0.45[n];"
            "[1:a]volume=0.14[b1];"
            "[2:a]volume=0.07[b2];"
            "[n][b1][b2]amix=inputs=3,afade=t=in:st=0:d=1.5,afade=t=out:st=28.5:d=2.0",
            "public/audio/ambient_bed.mp3",
        ]
    )

    run_ffmpeg(
        [
            "-f", "lavfi",
            "-i", "anoisesrc=d=0.42:c=white:a=0.4",
            "-af", "bandpass=f=900:w=550,afade=t=in:st=0:d=0.08,afade=t=out:st=0.14:d=0.28,volume=0.75",
            "public/audio/sfx_whip.wav",
        ]
    )

    run_ffmpeg(
        [
            "-f", "lavfi",
            "-i", "sine=f=1680:d=0.07",
            "-af", "afade=t=out:st=0.01:d=0.06,volume=0.45",
            "public/audio/sfx_tick.wav",
        ]
    )

    run_ffmpeg(
        [
            "-f", "lavfi",
            "-i", "sine=f=180:d=1.2",
            "-af", "asetrate=44100*1.4,aresample=44100,afade=t=in:st=0:d=0.5,afade=t=out:st=0.75:d=0.4,volume=0.32",
            "public/audio/sfx_swell.wav",
        ]
    )

    run_ffmpeg(
        [
            "-f", "lavfi",
            "-i", "sine=f=68:d=0.65",
            "-af", "afade=t=in:st=0:d=0.02,afade=t=out:st=0.12:d=0.53,volume=0.85",
            "public/audio/sfx_impact.wav",
        ]
    )

    run_ffmpeg(
        [
            "-f", "lavfi",
            "-i", "sine=f=880:d=0.55",
            "-f", "lavfi",
            "-i", "sine=f=1320:d=0.55",
            "-filter_complex", "[0:a][1:a]amix=inputs=2,afade=t=out:st=0.05:d=0.5,volume=0.35",
            "public/audio/sfx_chime.wav",
        ]
    )
    print("Generated ambient bed + 5 studio SFX files.")


if __name__ == "__main__":
    asyncio.run(generate_voice_and_captions())
    generate_sfx()
