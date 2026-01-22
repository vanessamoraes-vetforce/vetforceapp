import { motion } from "framer-motion";
import { Flame } from "lucide-react";
import { cn } from "@/lib/utils";

interface StreakDisplayProps {
  days: number;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function StreakDisplay({ days, className, size = "md" }: StreakDisplayProps) {
  const isActive = days > 0;
  
  const sizeStyles = {
    sm: "text-sm gap-1",
    md: "text-base gap-2",
    lg: "text-lg gap-2",
  };

  const iconSizes = {
    sm: "w-4 h-4",
    md: "w-5 h-5",
    lg: "w-6 h-6",
  };

  return (
    <motion.div
      className={cn(
        "flex items-center font-bold",
        sizeStyles[size],
        isActive ? "text-orange-500" : "text-muted-foreground",
        className
      )}
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 200 }}
    >
      <motion.div
        animate={isActive ? {
          scale: [1, 1.2, 1],
          rotate: [0, -5, 5, 0],
        } : {}}
        transition={{
          duration: 0.5,
          repeat: isActive ? Infinity : 0,
          repeatDelay: 2,
        }}
      >
        <Flame className={cn(iconSizes[size], isActive && "drop-shadow-[0_0_8px_rgba(249,115,22,0.5)]")} />
      </motion.div>
      <span>{days}</span>
      {size !== "sm" && <span className="font-normal text-muted-foreground">dias</span>}
    </motion.div>
  );
}
