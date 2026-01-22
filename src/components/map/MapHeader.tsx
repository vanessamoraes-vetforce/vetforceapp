import { motion } from 'framer-motion';
import { Flame, Star, Trophy, Settings, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

interface MapHeaderProps {
  displayName: string | null;
  avatarUrl: string | null;
  totalXp: number;
  streakDays: number;
  level: number;
}

export function MapHeader({ displayName, avatarUrl, totalXp, streakDays, level }: MapHeaderProps) {
  return (
    <motion.header
      className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border"
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
    >
      <div className="max-w-lg mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo/Brand */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">VF</span>
            </div>
            <span className="font-bold text-foreground hidden sm:block">VetForce</span>
          </Link>

          {/* Stats Row */}
          <div className="flex items-center gap-4">
            {/* Streak */}
            <motion.div
              className="flex items-center gap-1.5"
              whileHover={{ scale: 1.05 }}
            >
              <div className={`p-1.5 rounded-full ${streakDays > 0 ? 'bg-orange-100 text-orange-500' : 'bg-muted text-muted-foreground'}`}>
                <Flame className="w-4 h-4" />
              </div>
              <span className={`text-sm font-bold ${streakDays > 0 ? 'text-orange-500' : 'text-muted-foreground'}`}>
                {streakDays}
              </span>
            </motion.div>

            {/* XP */}
            <motion.div
              className="flex items-center gap-1.5"
              whileHover={{ scale: 1.05 }}
            >
              <div className="p-1.5 rounded-full bg-accent/20 text-accent">
                <Star className="w-4 h-4" />
              </div>
              <span className="text-sm font-bold text-accent-foreground">
                {totalXp.toLocaleString()}
              </span>
            </motion.div>

            {/* Level */}
            <Link to="/achievements">
              <motion.div
                className="flex items-center gap-1.5"
                whileHover={{ scale: 1.05 }}
              >
                <div className="p-1.5 rounded-full bg-primary/20 text-primary">
                  <Trophy className="w-4 h-4" />
                </div>
                <span className="text-sm font-bold text-primary">
                  Nv.{level}
                </span>
              </motion.div>
            </Link>

            {/* Profile */}
            <Link to="/profile">
              <Button variant="ghost" size="icon" className="w-8 h-8">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="Avatar" className="w-6 h-6 rounded-full" />
                ) : (
                  <User className="w-4 h-4" />
                )}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </motion.header>
  );
}
