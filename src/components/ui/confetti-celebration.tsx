import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface ConfettiPiece {
  id: number;
  x: number;
  color: string;
  delay: number;
  rotation: number;
  size: number;
}

interface ConfettiCelebrationProps {
  show: boolean;
  message?: string;
  onComplete?: () => void;
  playSound?: () => void;
}

const COLORS = [
  "hsl(75, 35%, 35%)",   // Primary olive
  "hsl(42, 75%, 55%)",   // Gold
  "hsl(142, 70%, 40%)",  // Success green
  "hsl(45, 30%, 97%)",   // Cream
  "hsl(30, 60%, 45%)",   // Bronze
];

export function ConfettiCelebration({
  show,
  message = "Parabéns!",
  onComplete,
  playSound,
}: ConfettiCelebrationProps) {
  const [visible, setVisible] = useState(false);
  const [confetti, setConfetti] = useState<ConfettiPiece[]>([]);

  const generateConfetti = useCallback(() => {
    const pieces: ConfettiPiece[] = [];
    for (let i = 0; i < 30; i++) {
      pieces.push({
        id: i,
        x: Math.random() * 100,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        delay: Math.random() * 0.3,
        rotation: Math.random() * 360,
        size: 6 + Math.random() * 8,
      });
    }
    return pieces;
  }, []);

  // Handle click to dismiss
  const handleDismiss = useCallback(() => {
    setVisible(false);
    onComplete?.();
  }, [onComplete]);

  useEffect(() => {
    if (show) {
      setVisible(true);
      setConfetti(generateConfetti());
      playSound?.();
      
      // Auto-dismiss after 4 seconds max (reduced from previous)
      const timer = setTimeout(() => {
        setVisible(false);
        onComplete?.();
      }, 4000);
      
      return () => clearTimeout(timer);
    }
  }, [show, generateConfetti, onComplete, playSound]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-50 overflow-hidden cursor-pointer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleDismiss}
        >
          {/* Confetti pieces */}
          {confetti.map((piece) => (
            <motion.div
              key={piece.id}
              className="absolute top-0 rounded-sm"
              style={{
                left: `${piece.x}%`,
                width: piece.size,
                height: piece.size * 0.6,
                backgroundColor: piece.color,
              }}
              initial={{ 
                y: -20, 
                rotate: 0,
                opacity: 1,
              }}
              animate={{ 
                y: window.innerHeight + 50,
                rotate: piece.rotation + 720,
                opacity: [1, 1, 0],
              }}
              transition={{
                duration: 2.5,
                delay: piece.delay,
                ease: [0.25, 0.46, 0.45, 0.94],
              }}
            />
          ))}
          
          {/* Message overlay */}
          <motion.div
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ delay: 0.2 }}
          >
            <div className="bg-card/95 backdrop-blur-sm rounded-2xl px-8 py-6 shadow-2xl border border-border">
              <motion.h2
                className="text-2xl md:text-3xl font-bold text-center text-gradient-primary"
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                {message}
              </motion.h2>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
