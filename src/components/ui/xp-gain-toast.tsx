import { motion, AnimatePresence } from "framer-motion";
import { Star } from "lucide-react";
import { useEffect, useState } from "react";

interface XpGainToastProps {
  show: boolean;
  amount: number;
  onComplete?: () => void;
  playSound?: () => void;
}

export function XpGainToast({ show, amount, onComplete, playSound }: XpGainToastProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (show && amount > 0) {
      setVisible(true);
      playSound?.();
      
      const timer = setTimeout(() => {
        setVisible(false);
        onComplete?.();
      }, 2000);
      
      return () => clearTimeout(timer);
    }
  }, [show, amount, onComplete, playSound]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed top-20 right-4 z-50"
          initial={{ opacity: 0, x: 50, scale: 0.8 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 50, scale: 0.8 }}
          transition={{ type: "spring", damping: 15 }}
        >
          <div className="flex items-center gap-2 bg-gradient-to-r from-amber-500 to-yellow-400 text-amber-950 px-4 py-2 rounded-full shadow-lg shadow-amber-500/30 font-bold">
            <motion.div
              initial={{ rotate: -30, scale: 0 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ delay: 0.1, type: "spring" }}
            >
              <Star className="h-5 w-5 fill-current" />
            </motion.div>
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              +{amount} XP
            </motion.span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
