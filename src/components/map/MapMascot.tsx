import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { GUIDES, GuideType } from '@/constants/tracks';

interface MapMascotProps {
  guideType: GuideType;
  streakDays: number;
  totalXp: number;
  progressPercent: number;
}

const MESSAGES = {
  welcome: [
    'Vamos passo a passo.',
    'Cada aula te aproxima do objetivo.',
    'Pronto pra evoluir?',
  ],
  streak: [
    'Você está em sequência! Continue assim.',
    'Sua constância é impressionante!',
    'Sequência de dias mantida!',
  ],
  progress: [
    'Você está evoluindo.',
    'Continue a trilha.',
    'Bom trabalho até aqui!',
  ],
  encouragement: [
    'Cada passo conta.',
    'Seu cão vai te agradecer.',
    'O conhecimento transforma.',
  ],
};

export function MapMascot({ guideType, streakDays, totalXp, progressPercent }: MapMascotProps) {
  const [currentMessage, setCurrentMessage] = useState('');
  const [showMessage, setShowMessage] = useState(true);
  const guide = GUIDES[guideType];

  useEffect(() => {
    // Select message based on context
    let messagePool = MESSAGES.welcome;
    
    if (streakDays >= 3) {
      messagePool = MESSAGES.streak;
    } else if (progressPercent > 50) {
      messagePool = MESSAGES.progress;
    } else if (totalXp > 100) {
      messagePool = MESSAGES.encouragement;
    }

    const randomIndex = Math.floor(Math.random() * messagePool.length);
    setCurrentMessage(messagePool[randomIndex]);

    // Cycle messages every 8 seconds
    const interval = setInterval(() => {
      setShowMessage(false);
      setTimeout(() => {
        const newIndex = Math.floor(Math.random() * messagePool.length);
        setCurrentMessage(messagePool[newIndex]);
        setShowMessage(true);
      }, 300);
    }, 8000);

    return () => clearInterval(interval);
  }, [streakDays, totalXp, progressPercent]);

  return (
    <motion.div
      className="flex items-end gap-3"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Mascot avatar */}
      <motion.div
        className="relative"
        animate={{ y: [0, -5, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      >
        <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-primary/10 border-3 border-primary overflow-hidden flex items-center justify-center">
          <img 
            src={guide.image} 
            alt={guide.name}
            className="w-14 h-14 md:w-18 md:h-18 object-cover"
            onError={(e) => {
              // Fallback to emoji if image fails
              e.currentTarget.style.display = 'none';
              e.currentTarget.parentElement!.innerHTML = '🐕';
            }}
          />
        </div>
        {/* Name badge */}
        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap">
          {guide.name}
        </div>
      </motion.div>

      {/* Speech bubble */}
      <AnimatePresence mode="wait">
        {showMessage && (
          <motion.div
            key={currentMessage}
            initial={{ opacity: 0, scale: 0.8, x: -10 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.8, x: -10 }}
            className="relative bg-card border border-border rounded-xl px-4 py-2 shadow-md max-w-[200px]"
          >
            {/* Speech bubble tail */}
            <div className="absolute left-0 top-1/2 -translate-x-2 -translate-y-1/2 w-0 h-0 border-t-8 border-t-transparent border-r-8 border-r-card border-b-8 border-b-transparent" />
            <p className="text-sm text-foreground">{currentMessage}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
