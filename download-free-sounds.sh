#!/bin/bash

# Script to download free sound effects
# Using sounds from freesound.org and other public domain sources

SOUNDS_DIR="public/assets/sounds"

echo "=== Downloading Free Sound Effects ==="
echo ""

# Create directory if needed
mkdir -p "$SOUNDS_DIR"

# Download sounds from reliable sources with direct links
# These are Creative Commons 0 / Public Domain sounds

echo "Downloading select.mp3 (UI click sound)..."
curl -L -o "$SOUNDS_DIR/select.mp3" "https://cdn.pixabay.com/audio/2021/08/04/audio_0625c1539c.mp3" 2>/dev/null

echo "Downloading correct.mp3 (Success sound)..."
curl -L -o "$SOUNDS_DIR/correct.mp3" "https://cdn.pixabay.com/audio/2021/08/04/audio_12b0c7443c.mp3" 2>/dev/null

echo "Downloading incorrect.mp3 (Error sound)..."
curl -L -o "$SOUNDS_DIR/incorrect.mp3" "https://cdn.pixabay.com/audio/2022/03/10/audio_c6c3c8a8eb.mp3" 2>/dev/null

echo "Downloading next.mp3 (Transition sound)..."
curl -L -o "$SOUNDS_DIR/next.mp3" "https://cdn.pixabay.com/audio/2021/08/04/audio_bb630cc098.mp3" 2>/dev/null

echo "Downloading reveal.mp3 (Notification sound)..."
curl -L -o "$SOUNDS_DIR/reveal.mp3" "https://cdn.pixabay.com/audio/2021/08/04/audio_5b28df304d.mp3" 2>/dev/null

echo ""
echo "Checking downloaded files..."
ls -lh "$SOUNDS_DIR"/*.mp3

echo ""
echo "✅ Done! Sound effects downloaded."
echo ""
echo "Test a sound: afplay $SOUNDS_DIR/correct.mp3"
echo ""

