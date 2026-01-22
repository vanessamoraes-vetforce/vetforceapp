import { Volume2, VolumeX } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface SoundToggleProps {
  className?: string;
  showLabel?: boolean;
  soundEnabled: boolean;
  onToggle: () => void;
  playSound?: () => void;
}

export function SoundToggle({ 
  className, 
  showLabel = false, 
  soundEnabled, 
  onToggle,
  playSound 
}: SoundToggleProps) {

  const handleToggle = () => {
    onToggle();
    if (!soundEnabled && playSound) {
      // Will play after toggle enables sound
      setTimeout(() => playSound(), 50);
    }
  };

  return (
    <motion.button
      onClick={handleToggle}
      className={cn(
        "flex items-center gap-2 p-2 rounded-lg transition-colors",
        "hover:bg-muted text-muted-foreground hover:text-foreground",
        className
      )}
      whileTap={{ scale: 0.95 }}
      transition={{ duration: 0.1 }}
      aria-label={soundEnabled ? "Desativar sons" : "Ativar sons"}
    >
      <motion.div
        initial={false}
        animate={{ rotate: soundEnabled ? 0 : -10 }}
        transition={{ type: "spring", stiffness: 300 }}
      >
        {soundEnabled ? (
          <Volume2 className="h-5 w-5" />
        ) : (
          <VolumeX className="h-5 w-5" />
        )}
      </motion.div>
      {showLabel && (
        <span className="text-sm font-medium">
          {soundEnabled ? "Sons ativados" : "Sons desativados"}
        </span>
      )}
    </motion.button>
  );
}
