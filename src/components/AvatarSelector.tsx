import { forwardRef } from 'react';
import { DOG_AVATARS, AvatarKey } from '@/constants/avatars';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface AvatarSelectorProps {
  selectedAvatar: AvatarKey | null;
  onSelect: (avatarKey: AvatarKey) => void;
  className?: string;
}

export const AvatarSelector = forwardRef<HTMLDivElement, AvatarSelectorProps>(
  ({ selectedAvatar, onSelect, className }, ref) => {
    return (
      <div ref={ref} className={cn("grid grid-cols-5 gap-2", className)}>
        {DOG_AVATARS.map((avatar, index) => (
          <motion.button
            key={avatar.key}
            type="button"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.03 }}
            onClick={() => onSelect(avatar.key)}
            className={cn(
              "flex flex-col items-center justify-center p-2 rounded-xl border-2 transition-all",
              "hover:border-primary hover:bg-primary/5 hover:scale-105",
              selectedAvatar === avatar.key
                ? "border-primary bg-primary/10 ring-2 ring-primary ring-offset-2"
                : "border-border bg-card"
            )}
            title={avatar.description}
          >
            <img 
              src={avatar.image} 
              alt={avatar.name}
              className="w-10 h-10 object-contain"
            />
            <span className="text-[10px] font-medium text-muted-foreground truncate w-full text-center mt-1">
              {avatar.name}
            </span>
          </motion.button>
        ))}
      </div>
    );
  }
);

AvatarSelector.displayName = 'AvatarSelector';
