#!/bin/bash

# Script to download free sound effects for the quiz app
# These sounds are from freesound.org (Creative Commons 0 - Public Domain)

echo "Downloading sound effects..."

SOUNDS_DIR="public/assets/sounds"

# Create directory if it doesn't exist
mkdir -p "$SOUNDS_DIR"

# Download sounds using curl
# Note: These are placeholder URLs - you'll need to replace with actual sound URLs

echo "To add sounds to your quiz app:"
echo ""
echo "Option 1: Download from free sound libraries"
echo "  - Visit: https://freesound.org/"
echo "  - Visit: https://pixabay.com/sound-effects/"
echo "  - Visit: https://mixkit.co/free-sound-effects/"
echo ""
echo "Option 2: Use simple beep sounds (macOS)"
echo "  I can generate simple system beeps for testing"
echo ""
echo "Option 3: Use text-to-speech to create placeholder sounds"
echo ""
echo "Which option would you like? (Press Ctrl+C to cancel)"

# Generate simple test sounds using macOS say command
generate_test_sounds() {
    echo "Generating test sounds using text-to-speech..."
    
    # Next sound
    say -o "$SOUNDS_DIR/next.aiff" "Next" --data-format=LEI16@22050
    echo "✓ Created next.aiff"
    
    # Select sound  
    say -o "$SOUNDS_DIR/select.aiff" "Click" --data-format=LEI16@22050
    echo "✓ Created select.aiff"
    
    # Reveal sound
    say -o "$SOUNDS_DIR/reveal.aiff" "Reveal" --data-format=LEI16@22050
    echo "✓ Created reveal.aiff"
    
    # Correct sound
    say -o "$SOUNDS_DIR/correct.aiff" "Correct!" --data-format=LEI16@22050
    echo "✓ Created correct.aiff"
    
    # Incorrect sound
    say -o "$SOUNDS_DIR/incorrect.aiff" "Try again" --data-format=LEI16@22050
    echo "✓ Created incorrect.aiff"
    
    echo ""
    echo "Note: These are .aiff files. You'll need to convert to .mp3 or update the code to use .aiff"
    echo "To convert, install ffmpeg: brew install ffmpeg"
    echo "Then run: for f in $SOUNDS_DIR/*.aiff; do ffmpeg -i \"\$f\" \"\${f%.aiff}.mp3\"; done"
}

# Check if user wants test sounds
read -p "Generate test sounds using text-to-speech? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    generate_test_sounds
fi

