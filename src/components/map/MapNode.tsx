import { motion } from 'framer-motion';
import { Check, Lock, Play, Star } from 'lucide-react';
import { cn } from '@/lib/utils';

export type NodeStatus = 'locked' | 'available' | 'current' | 'completed';

interface MapNodeProps {
  lessonNumber: number;
  title: string;
  status: NodeStatus;
  xpReward: number;
  onClick?: () => void;
  position: 'left' | 'center' | 'right';
  isFirst?: boolean;
  isLast?: boolean;
}

export function MapNode({
  lessonNumber,
  title,
  status,
  xpReward,
  onClick,
  position,
  isFirst,
  isLast,
}: MapNodeProps) {
  const isClickable = status === 'available' || status === 'current' || status === 'completed';

  const positionClasses = {
    left: 'ml-8 md:ml-16',
    center: 'mx-auto',
    right: 'mr-8 md:mr-16 ml-auto',
  };

  const statusStyles = {
    locked: 'border-muted bg-muted/30 text-muted-foreground cursor-not-allowed',
    available: 'border-primary/60 bg-primary/10 text-primary cursor-pointer hover:scale-110 hover:bg-primary/20',
    current: 'border-primary bg-primary text-primary-foreground cursor-pointer shadow-lg',
    completed: 'border-accent bg-accent text-accent-foreground cursor-pointer hover:scale-105',
  };

  const iconByStatus = {
    locked: <Lock className="w-5 h-5" />,
    available: <Play className="w-5 h-5" />,
    current: <Play className="w-5 h-5" />,
    completed: <Check className="w-5 h-5 stroke-[3]" />,
  };

  return (
    <div className={cn('flex flex-col items-center gap-2 w-fit', positionClasses[position])}>
      <motion.button
        onClick={isClickable ? onClick : undefined}
        disabled={!isClickable}
        className={cn(
          'relative flex items-center justify-center w-16 h-16 md:w-20 md:h-20 rounded-full border-4 transition-colors duration-300',
          statusStyles[status]
        )}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.3, delay: lessonNumber * 0.05 }}
        whileHover={isClickable ? { scale: 1.1 } : undefined}
        whileTap={isClickable ? { scale: 0.95 } : undefined}
      >
        {status === 'current' && (
          <motion.div
            className="absolute inset-0 rounded-full border-4 border-primary"
            animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        )}

        {iconByStatus[status]}

        {/* Lesson number badge */}
        <div className={cn(
          'absolute -top-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold',
          status === 'completed' ? 'bg-accent-dark text-white' :
          status === 'current' || status === 'available' ? 'bg-primary-foreground text-primary' :
          'bg-muted-foreground/30 text-muted-foreground'
        )}>
          {lessonNumber}
        </div>

        {/* Stars for completed */}
        {status === 'completed' && (
          <motion.div
            className="absolute -bottom-1 left-1/2 -translate-x-1/2 flex gap-0.5"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            {[1, 2, 3].map((star) => (
              <Star key={star} className="w-3 h-3 fill-accent text-accent" />
            ))}
          </motion.div>
        )}
      </motion.button>

      {/* Title & XP */}
      <motion.div
        className="text-center max-w-[120px]"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: lessonNumber * 0.05 + 0.1 }}
      >
        <p className={cn(
          'text-xs md:text-sm font-medium line-clamp-2',
          status === 'locked' ? 'text-muted-foreground' : 'text-foreground'
        )}>
          {title}
        </p>
        {status !== 'locked' && (
          <span className="text-[10px] text-accent font-bold">+{xpReward} XP</span>
        )}
      </motion.div>
    </div>
  );
}
