import * as React from "react";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface AnimatedCheckboxProps
  extends React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root> {
  onCheckedWithSound?: (checked: boolean) => void;
  playSound?: () => void;
}

const AnimatedCheckbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  AnimatedCheckboxProps
>(({ className, onCheckedChange, onCheckedWithSound, playSound, ...props }, ref) => {

  const handleCheckedChange = (checked: boolean | "indeterminate") => {
    if (checked === true && playSound) {
      playSound();
    }
    onCheckedChange?.(checked);
    if (typeof checked === 'boolean') {
      onCheckedWithSound?.(checked);
    }
  };

  return (
    <CheckboxPrimitive.Root
      ref={ref}
      className={cn(
        "peer h-5 w-5 shrink-0 rounded-md border-2 border-primary ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground",
        className
      )}
      onCheckedChange={handleCheckedChange}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        className={cn("flex items-center justify-center text-current")}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key="check"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{
              type: "spring",
              stiffness: 500,
              damping: 25,
              duration: 0.18,
            }}
          >
            <Check className="h-4 w-4" strokeWidth={3} />
          </motion.div>
        </AnimatePresence>
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
});

AnimatedCheckbox.displayName = "AnimatedCheckbox";

export { AnimatedCheckbox };
