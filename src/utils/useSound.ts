import { useCallback, useEffect, useState } from 'react';
import { Howl } from 'howler';
import selectSound from '../assets/sounds/select.mp3';
import correctSound from '../assets/sounds/correct.mp3';
import incorrectSound from '../assets/sounds/incorrect.mp3';
import nextSound from '../assets/sounds/next.mp3';
import revealSound from '../assets/sounds/reveal.mp3';

const MUTE_STORAGE_KEY = 'quiz-app:muted';

const soundFiles: Record<string, string> = {
  select: selectSound,
  correct: correctSound,
  incorrect: incorrectSound,
  next: nextSound,
  reveal: revealSound,
};

const soundCache: Record<string, Howl> = {};

function getInitialMuted(): boolean {
  try {
    return window.localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

let isMutedGlobal = getInitialMuted();
const muteListeners = new Set<(muted: boolean) => void>();

function setMutedGlobal(next: boolean) {
  isMutedGlobal = next;
  try {
    window.localStorage.setItem(MUTE_STORAGE_KEY, String(next));
  } catch {
    // Ignore storage errors in restricted environments.
  }
  muteListeners.forEach((listener) => listener(next));
}

function getHowl(baseName: string): Howl | null {
  const soundPath = soundFiles[baseName];
  if (!soundPath) {
    return null;
  }
  if (!soundCache[baseName]) {
    soundCache[baseName] = new Howl({
      src: [soundPath],
      volume: 0.5,
      preload: true,
    });
  }
  return soundCache[baseName];
}

export function useSoundMute() {
  const [muted, setMuted] = useState<boolean>(isMutedGlobal);

  useEffect(() => {
    muteListeners.add(setMuted);
    return () => {
      muteListeners.delete(setMuted);
    };
  }, []);

  const toggleMute = useCallback(() => {
    setMutedGlobal(!isMutedGlobal);
  }, []);

  return { muted, toggleMute };
}

export function useSound() {
  return useCallback((name: string) => {
    if (isMutedGlobal) {
      return;
    }
    try {
      const baseName = name.replace(/\.(mp3|aiff|wav|m4a)$/, '');
      const sound = getHowl(baseName);
      if (!sound) {
        return;
      }
      sound.stop();
      sound.play();
    } catch {
      // Ignore audio playback errors when autoplay is blocked by the browser.
    }
  }, []);
}
