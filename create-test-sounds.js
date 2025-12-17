/**
 * Creates simple test sounds using macOS text-to-speech
 * These are temporary sounds for testing - replace with better sounds later
 */

const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const soundsDir = path.join(__dirname, 'public', 'assets', 'sounds');

console.log('\n=== Creating Test Sounds ===\n');

// Ensure directory exists
if (!fs.existsSync(soundsDir)) {
  fs.mkdirSync(soundsDir, { recursive: true });
}

const sounds = [
  { name: 'next', text: 'Next', description: 'Navigation sound' },
  { name: 'select', text: 'Click', description: 'Selection sound' },
  { name: 'reveal', text: 'Reveal', description: 'Reveal answer sound' },
  { name: 'correct', text: 'Correct!', description: 'Correct answer sound' },
  { name: 'incorrect', text: 'Oops', description: 'Wrong answer sound' }
];

console.log('Using macOS text-to-speech to create simple sounds...\n');

try {
  sounds.forEach(sound => {
    const aiffPath = path.join(soundsDir, `${sound.name}.aiff`);
    const mp3Path = path.join(soundsDir, `${sound.name}.mp3`);
    
    console.log(`Creating ${sound.name}.mp3 (${sound.description})...`);
    
    // Create AIFF using 'say' command
    execSync(`say -o "${aiffPath}" "${sound.text}" --data-format=LEI16@22050`, { stdio: 'ignore' });
    
    // Try to convert to MP3 using ffmpeg if available
    try {
      execSync(`ffmpeg -y -i "${aiffPath}" -ac 1 -ar 22050 -b:a 64k "${mp3Path}"`, { stdio: 'ignore' });
      // Delete the AIFF file if MP3 was created successfully
      fs.unlinkSync(aiffPath);
      console.log(`  ✓ Created ${sound.name}.mp3`);
    } catch (ffmpegError) {
      // If ffmpeg is not available, just use AIFF
      console.log(`  ✓ Created ${sound.name}.aiff (install ffmpeg for MP3: brew install ffmpeg)`);
    }
  });
  
  console.log('\n✅ Test sounds created successfully!');
  console.log('\nNote: These are simple voice sounds for testing.');
  console.log('For better audio, download sound effects from:');
  console.log('  • https://pixabay.com/sound-effects/');
  console.log('  • https://mixkit.co/free-sound-effects/');
  
  // Check if we need to update the code to use .aiff
  const hasMP3 = fs.existsSync(path.join(soundsDir, 'next.mp3'));
  if (!hasMP3) {
    console.log('\n⚠️  You need to update the code to use .aiff files:');
    console.log('   Or install ffmpeg: brew install ffmpeg');
    console.log('   Then run this script again.');
  }
  
} catch (error) {
  console.error('Error creating sounds:', error.message);
  console.log('\nAlternative: Manually download sounds from:');
  console.log('  • https://pixabay.com/sound-effects/');
  console.log('Save them to:', soundsDir);
}

console.log('');

