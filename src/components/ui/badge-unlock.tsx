import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

interface BadgeUnlockProps {
  show: boolean;
  badgeName: string;
  badgeImage?: string;
  tier?: "bronze" | "silver" | "gold";
  onClose?: () => void;
  playSound?: () => void;
}

export function BadgeUnlock({
  show,
  badgeName,
  badgeImage,
  tier = "gold",
  onClose,
  playSound,
}: BadgeUnlockProps) {
  const [visible, setVisible] = useState(show);

  useEffect(() => {
    if (show) {
      setVisible(true);
      playSound?.();
      
      const timer = setTimeout(() => {
        setVisible(false);
        onClose?.();
      }, 4000);
      
      return () => clearTimeout(timer);
    }
  }, [show, onClose, playSound]);

  const tierStyles = {
    bronze: "from-amber-700 to-amber-500",
    silver: "from-gray-400 to-gray-300",
    gold: "from-yellow-500 to-amber-400",
  };

  const glowStyles = {
    bronze: "shadow-amber-500/50",
    silver: "shadow-gray-400/50",
    gold: "shadow-yellow-400/50",
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => {
            setVisible(false);
            onClose?.();
          }}
        >
          <motion.div
            className="flex flex-col items-center gap-4 p-8"
            initial={{ scale: 0.5, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: -20 }}
            transition={{ type: "spring", damping: 15, stiffness: 200 }}
          >
            {/* Glow effect */}
            <motion.div
              className={cn(
                "absolute inset-0 rounded-full blur-3xl",
                `bg-gradient-to-r ${tierStyles[tier]}`,
                glowStyles[tier]
              )}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ 
                opacity: [0.3, 0.6, 0.3],
                scale: [0.8, 1.2, 0.8],
              }}
              transition={{ 
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
            
            {/* Badge container */}
            <motion.div
              className={cn(
                "relative z-10 flex h-32 w-32 items-center justify-center rounded-full",
                `bg-gradient-to-br ${tierStyles[tier]}`,
                "shadow-2xl",
                glowStyles[tier]
              )}
              initial={{ rotateY: -90 }}
              animate={{ rotateY: 0 }}
              transition={{ type: "spring", damping: 12, stiffness: 100, delay: 0.2 }}
            >
              {badgeImage ? (
                <img 
                  src={badgeImage} 
                  alt={badgeName}
                  className="h-20 w-20 object-contain drop-shadow-lg"
                />
              ) : (
                <span className="text-5xl">🏆</span>
              )}
            </motion.div>
            
            {/* Text */}
            <motion.div
              className="relative z-10 text-center"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <p className="text-sm font-medium uppercase tracking-wider text-white/80">
                Conquista Desbloqueada!
              </p>
              <h3 className="mt-1 text-2xl font-bold text-white">
                {badgeName}
              </h3>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
