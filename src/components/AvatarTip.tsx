import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/hooks/useAuth';
import { getAvatarByKey, getRandomTip, AVATAR_TIPS } from '@/constants/avatars';
import { X, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface AvatarTipProps {
  context: keyof typeof AVATAR_TIPS;
  className?: string;
}

export const AvatarTip = ({ context, className }: AvatarTipProps) => {
  const { profile } = useAuth();
  const [tip, setTip] = useState('');
  const [isVisible, setIsVisible] = useState(true);
  const [isAnimating, setIsAnimating] = useState(false);

  const avatar = getAvatarByKey(profile?.avatar_key || 'labrador');

  useEffect(() => {
    setTip(getRandomTip(context));
  }, [context]);

  const refreshTip = () => {
    setIsAnimating(true);
    setTimeout(() => {
      setTip(getRandomTip(context));
      setIsAnimating(false);
    }, 300);
  };

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        className={className}
      >
        <div className="relative flex items-start gap-3 p-4 rounded-xl bg-gradient-to-r from-primary/5 to-accent/5 border border-primary/20">
          {/* Avatar */}
          <div className="flex-shrink-0 w-12 h-12 rounded-full overflow-hidden bg-primary/10">
            <img 
              src={avatar.image} 
              alt={avatar.name}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-primary mb-1">
              {avatar.name} diz:
            </p>
            <motion.p
              key={tip}
              initial={{ opacity: 0 }}
              animate={{ opacity: isAnimating ? 0 : 1 }}
              className="text-sm text-foreground"
            >
              {tip}
            </motion.p>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={refreshTip}
              disabled={isAnimating}
            >
              <RefreshCw className={`w-4 h-4 ${isAnimating ? 'animate-spin' : ''}`} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setIsVisible(false)}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
