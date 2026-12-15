import { useCallback } from 'react';
import { Howl } from 'howler';
import selectSound from '../assets/sounds/select.mp3';
import correctSound from '../assets/sounds/correct.mp3';
import incorrectSound from '../assets/sounds/incorrect.mp3';
import nextSound from '../assets/sounds/next.mp3';
import revealSound from '../assets/sounds/reveal.mp3';

const soundFiles: Record<string, string> = {
  select: selectSound,
  correct: correctSound,
  incorrect: incorrectSound,
  next: nextSound,
  reveal: revealSound,
};

export function useSound() {
  return useCallback((name: string) => {
    try {
      const baseName = name.replace(/\.(mp3|aiff|wav|m4a)$/, '');
      const soundPath = soundFiles[baseName];
      if (!soundPath) {
        return;
      }

      const sound = new Howl({
        src: [soundPath],
        volume: 0.5,
        html5: true,
      });

      sound.play();
    } catch {
      // Ignore audio playback errors when autoplay is blocked by the browser.
    }
  }, []);
}
