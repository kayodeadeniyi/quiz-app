/**
 * Script to help set up sound effects for the quiz app
 * 
 * Option 1: Downloads free sound effects (requires internet)
 * Option 2: Provides instructions for manual download
 */

const https = require('https');
const fs = require('fs');
const path = require('path');

const soundsDir = path.join(__dirname, 'public', 'assets', 'sounds');

// Free sound effects from Pixabay (Creative Commons)
// These are example URLs - you may need to find actual direct download links
const soundUrls = {
  // You can find free sounds at:
  // - https://pixabay.com/sound-effects/
  // - https://freesound.org/
  // - https://mixkit.co/free-sound-effects/
  // - https://www.zapsplat.com/
};

console.log('\n=== Quiz App Sound Setup ===\n');
console.log('Your sound files are currently empty (0 bytes).');
console.log('\nHere are your options:\n');

console.log('1. Download FREE sound effects from these sources:');
console.log('   • Pixabay: https://pixabay.com/sound-effects/');
console.log('   • Mixkit: https://mixkit.co/free-sound-effects/');
console.log('   • FreeSound: https://freesound.org/');
console.log('   • Zapsplat: https://www.zapsplat.com/ (free with attribution)');
console.log('');
console.log('   Search for:');
console.log('   - "button click" or "ui click" → save as select.mp3');
console.log('   - "success" or "correct" → save as correct.mp3');
console.log('   - "error" or "wrong" → save as incorrect.mp3');
console.log('   - "whoosh" or "transition" → save as next.mp3');
console.log('   - "reveal" or "ding" → save as reveal.mp3');
console.log('');
console.log('   Save them to: ' + soundsDir);
console.log('');

console.log('2. Use AI to generate custom sounds:');
console.log('   • ElevenLabs: https://elevenlabs.io/sound-effects');
console.log('   • Soundraw: https://soundraw.io/');
console.log('');

console.log('3. Record your own sounds:');
console.log('   • Use QuickTime Player (macOS) → File → New Audio Recording');
console.log('   • Use Voice Memos app');
console.log('   • Export as .mp3 or .m4a format');
console.log('');

console.log('4. Buy professional sound packs:');
console.log('   • AudioJungle: https://audiojungle.net/');
console.log('   • Envato Elements: https://elements.envato.com/audio');
console.log('');

// Check if ffmpeg is available for format conversion
const { execSync } = require('child_process');
try {
  execSync('which ffmpeg', { stdio: 'ignore' });
  console.log('✓ FFmpeg is installed - you can convert any audio format to MP3');
  console.log('  Example: ffmpeg -i input.wav output.mp3');
  console.log('');
} catch (e) {
  console.log('ℹ Install FFmpeg for audio conversion: brew install ffmpeg');
  console.log('');
}

console.log('\n=== Quick Test ===');
console.log('Want to test with simple beep sounds?');
console.log('Run: node create-test-sounds.js');
console.log('');

