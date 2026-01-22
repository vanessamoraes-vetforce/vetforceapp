import * as React from "react";
import { motion, useSpring, useTransform, useMotionValueEvent } from "framer-motion";
import { cn } from "@/lib/utils";

interface AnimatedProgressProps {
  value: number;
  max?: number;
  className?: string;
  barClassName?: string;
  showLabel?: boolean;
  labelPosition?: "inside" | "outside";
}

export function AnimatedProgress({
  value,
  max = 100,
  className,
  barClassName,
  showLabel = false,
  labelPosition = "outside",
}: AnimatedProgressProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);
  const [displayPercentage, setDisplayPercentage] = React.useState(0);
  
  const springValue = useSpring(0, {
    stiffness: 100,
    damping: 20,
    restDelta: 0.001,
  });

  React.useEffect(() => {
    springValue.set(percentage);
  }, [percentage, springValue]);

  const width = useTransform(springValue, (v) => `${v}%`);
  
  useMotionValueEvent(springValue, "change", (latest) => {
    setDisplayPercentage(Math.round(latest));
  });

  return (
    <div className={cn("relative", className)}>
      <div className="vetforce-progress">
        <motion.div
          className={cn("vetforce-progress-bar", barClassName)}
          style={{ width }}
        />
        {showLabel && labelPosition === "inside" && percentage > 15 && (
          <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-primary-foreground">
            {displayPercentage}%
          </span>
        )}
      </div>
      {showLabel && labelPosition === "outside" && (
        <span className="absolute -right-12 top-1/2 -translate-y-1/2 text-sm font-medium text-muted-foreground">
          {displayPercentage}%
        </span>
      )}
    </div>
  );
}
