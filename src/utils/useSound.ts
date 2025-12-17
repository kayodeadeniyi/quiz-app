import { useCallback } from 'react';
import { Howl } from 'howler';

// Import sound files directly - webpack will handle them
const soundFiles: Record<string, string> = {
  select: require('../../public/assets/sounds/select.mp3'),
  correct: require('../../public/assets/sounds/correct.mp3'),
  incorrect: require('../../public/assets/sounds/incorrect.mp3'),
  next: require('../../public/assets/sounds/next.mp3'),
  reveal: require('../../public/assets/sounds/reveal.mp3'),
};

export function useSound() {
  // The returned function takes a filename (string) and plays the sound
  return useCallback((name: string) => {
    try {
      // Remove file extension if provided
      const baseName = name.replace(/\.(mp3|aiff|wav|m4a)$/, '');
      
      // Get the imported sound file path
      const soundPath = soundFiles[baseName];
      
      if (!soundPath) {
        console.error(`❌ Sound not found: ${baseName}`);
        console.log('Available sounds:', Object.keys(soundFiles));
        return;
      }
      
      console.log(`🔊 Playing sound: ${baseName}`);
      
      const sound = new Howl({
        src: [soundPath],
        volume: 0.5, // Set volume to 50%
        html5: true, // Use HTML5 audio for better Electron compatibility
        onload: () => {
          console.log(`✓ Sound loaded: ${baseName}`);
        },
        onloaderror: (id: any, error: any) => {
          console.error(`❌ Failed to load sound: ${baseName}`, error);
        },
        onplay: () => {
          console.log(`▶️ Playing: ${baseName}`);
        },
        onplayerror: (id: any, error: any) => {
          console.error(`❌ Failed to play sound: ${baseName}`, error);
        }
      });
      
      sound.play();
    } catch (error) {
      console.error(`❌ Error with sound: ${name}`, error);
    }
  }, []);
}
