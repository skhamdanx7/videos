#!/usr/bin/env bash
set -euo pipefail

mkdir -p out/chunks
rm -f out/chunks/part*.mp4 out/chunks/list.txt out/chunks/video_only.mp4

TOTAL_FRAMES=$(node -e "const sb=require('./src/data/storyboard.json'); console.log(Math.ceil(sb.meta.durationInSeconds * sb.meta.fps));")
PARTS=10
CHUNK_SIZE=$(( (TOTAL_FRAMES + PARTS - 1) / PARTS ))

echo "Total frames: $TOTAL_FRAMES | Rendering in $PARTS parts (~$CHUNK_SIZE frames each)..."

for i in $(seq 1 $PARTS); do
  START=$(( (i - 1) * CHUNK_SIZE ))
  END=$(( i * CHUNK_SIZE - 1 ))
  if [ "$END" -ge "$TOTAL_FRAMES" ]; then
    END=$(( TOTAL_FRAMES - 1 ))
  fi
  if [ "$START" -gt "$END" ]; then
    break
  fi

  PART_NUM=$(printf "%02d" "$i")
  OUT_FILE="out/chunks/part${PART_NUM}.mp4"
  echo ">>> Rendering Part ${PART_NUM}/10 (frames ${START}-${END})..."

  npx remotion render src/index.ts GeminiCarbonShort "$OUT_FILE" \
    --concurrency=1 \
    --frames="${START}-${END}" \
    --muted

  echo "file 'part${PART_NUM}.mp4'" >> out/chunks/list.txt
done

echo ">>> Concatenating 10 video parts..."
ffmpeg -y -f concat -safe 0 -i out/chunks/list.txt -c copy out/chunks/video_only.mp4

echo ">>> Muxing continuous master audio (Voiceover + SFX + Ambient Pad)..."
ffmpeg -y -i out/chunks/video_only.mp4 -i public/audio/master_mix.mp3 \
  -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -shortest \
  out/gemini-4-carbon-short.mp4

echo "DONE! Final video saved at: out/gemini-4-carbon-short.mp4"
ls -lh out/gemini-4-carbon-short.mp4
