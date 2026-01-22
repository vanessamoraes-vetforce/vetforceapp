import { useCallback, useEffect, useRef, useState } from 'react';

export type SoundType = 
  | 'ui_click'
  | 'lesson_complete'
  | 'xp_gain'
  | 'badge_unlock'
  | 'level_up';

const SOUND_PATHS: Record<SoundType, string> = {
  ui_click: '/sounds/ui_click.mp3',
  lesson_complete: '/sounds/lesson_complete.mp3',
  xp_gain: '/sounds/xp_gain.mp3',
  badge_unlock: '/sounds/badge_unlock.mp3',
  level_up: '/sounds/level_up.mp3',
};

const STORAGE_KEY = 'vetforce_sounds_enabled';

export function useSound() {
  const [soundEnabled, setSoundEnabled] = useState(() => {
    if (typeof window === 'undefined') return true;
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === null ? true : stored === 'true';
  });
  
  const audioCache = useRef<Map<SoundType, HTMLAudioElement>>(new Map());

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, String(soundEnabled));
  }, [soundEnabled]);

  // Preload sounds
  useEffect(() => {
    Object.entries(SOUND_PATHS).forEach(([key, path]) => {
      const audio = new Audio(path);
      audio.preload = 'auto';
      audio.volume = 0.5;
      audioCache.current.set(key as SoundType, audio);
    });

    return () => {
      audioCache.current.forEach(audio => {
        audio.pause();
        audio.src = '';
      });
      audioCache.current.clear();
    };
  }, []);

  const playSound = useCallback((type: SoundType) => {
    if (!soundEnabled) return;
    
    const audio = audioCache.current.get(type);
    if (audio) {
      audio.currentTime = 0;
      audio.play().catch(() => {
        // Ignore autoplay errors
      });
    }
  }, [soundEnabled]);

  const toggleSound = useCallback(() => {
    setSoundEnabled(prev => !prev);
  }, []);

  return {
    soundEnabled,
    setSoundEnabled,
    toggleSound,
    playSound,
  };
}

// Create a context for global sound state
import { createContext, useContext, ReactNode } from 'react';

interface SoundContextType {
  soundEnabled: boolean;
  toggleSound: () => void;
  playSound: (type: SoundType) => void;
}

const SoundContext = createContext<SoundContextType | null>(null);

export function SoundProvider({ children }: { children: ReactNode }) {
  const sound = useSound();
  
  return (
    <SoundContext.Provider value={{
      soundEnabled: sound.soundEnabled,
      toggleSound: sound.toggleSound,
      playSound: sound.playSound,
    }}>
      {children}
    </SoundContext.Provider>
  );
}

export function useSoundContext() {
  const context = useContext(SoundContext);
  if (!context) {
    throw new Error('useSoundContext must be used within a SoundProvider');
  }
  return context;
}
