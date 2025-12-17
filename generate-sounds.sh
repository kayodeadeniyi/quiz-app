#!/bin/bash

# Generate all sound effects using Sox
# Run this script if you need to regenerate the sounds

SOUNDS_DIR="public/assets/sounds"

echo "=== Generating Sound Effects with Sox ==="
echo ""

# Check if sox is installed
if ! command -v sox &> /dev/null; then
    echo "Error: Sox is not installed"
    echo "Install it with: brew install sox"
    exit 1
fi

# Create directory if needed
mkdir -p "$SOUNDS_DIR"

# Generate all sounds
echo "1. Generating select.mp3 (click sound)..."
sox -n -r 22050 -c 1 "$SOUNDS_DIR/select.mp3" synth 0.08 sine 1200 fade 0.01 0.08 0.02

echo "2. Generating correct.mp3 (success sound)..."
sox -n -r 22050 -c 1 "$SOUNDS_DIR/correct.mp3" synth 0.5 sine 523:784 fade 0.02 0.5 0.1

echo "3. Generating incorrect.mp3 (error sound)..."
sox -n -r 22050 -c 1 "$SOUNDS_DIR/incorrect.mp3" synth 0.3 sine 400:200 fade 0.01 0.3 0.05

echo "4. Generating next.mp3 (transition sound)..."
sox -n -r 22050 -c 1 "$SOUNDS_DIR/next.mp3" synth 0.2 whitenoise lowpass 3000 fade 0.02 0.2 0.08

echo "5. Generating reveal.mp3 (notification sound)..."
sox -n -r 22050 -c 1 "$SOUNDS_DIR/reveal.mp3" synth 0.4 sine 1047 fade 0.01 0.4 0.15

echo ""
echo "✅ All sounds generated successfully!"
echo ""
ls -lh "$SOUNDS_DIR"/*.mp3
echo ""
echo "Test in your app: npm start"

