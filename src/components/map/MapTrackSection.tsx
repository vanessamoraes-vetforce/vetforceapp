import { motion } from 'framer-motion';
import { Lock, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Track, Lesson } from '@/constants/tracks';
import { MapNode, NodeStatus } from './MapNode';
import { TrackProgressData } from '@/hooks/useProgress';
import { useNavigate } from 'react-router-dom';

interface MapTrackSectionProps {
  track: Track;
  lessons: Lesson[];
  progress: TrackProgressData | null;
  isUnlocked: boolean;
  trackIndex: number;
}

export function MapTrackSection({
  track,
  lessons,
  progress,
  isUnlocked,
  trackIndex,
}: MapTrackSectionProps) {
  const navigate = useNavigate();

  const getNodeStatus = (lesson: Lesson): NodeStatus => {
    if (!isUnlocked) return 'locked';
    
    const lessonProgress = progress?.lessons.find(l => l.lessonId === lesson.id);
    
    if (lessonProgress?.status === 'completed') return 'completed';
    
    // Find the first incomplete lesson
    const completedLessons = progress?.lessons.filter(l => l.status === 'completed') || [];
    const completedIds = completedLessons.map(l => l.lessonId);
    
    // Check if this is the next lesson to do
    const previousLesson = lessons.find(l => l.order === lesson.order - 1);
    const isPreviousCompleted = !previousLesson || completedIds.includes(previousLesson.id);
    const isCurrentLesson = !completedIds.includes(lesson.id) && isPreviousCompleted;
    
    if (isCurrentLesson) return 'current';
    if (completedIds.includes(lesson.id)) return 'completed';
    if (isPreviousCompleted) return 'available';
    
    return 'locked';
  };

  const getNodePosition = (index: number): 'left' | 'center' | 'right' => {
    const pattern = ['center', 'right', 'center', 'left'];
    return pattern[index % pattern.length] as 'left' | 'center' | 'right';
  };

  const handleNodeClick = (lesson: Lesson) => {
    navigate(`/lesson/${lesson.id}`);
  };

  const handleLockedTrackClick = () => {
    // Show elegant message - could be a toast or modal
  };

  return (
    <motion.div
      className="relative"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: trackIndex * 0.1 }}
    >
      {/* Track Header */}
      <div className={cn(
        'flex items-center gap-3 mb-6 p-4 rounded-xl',
        isUnlocked ? 'bg-primary/10' : 'bg-muted/50'
      )}>
        <div className={cn(
          'flex items-center justify-center w-12 h-12 rounded-full font-bold text-lg',
          isUnlocked ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
        )}>
          {track.id}
        </div>
        <div className="flex-1">
          <h3 className={cn(
            'font-bold text-base md:text-lg',
            isUnlocked ? 'text-foreground' : 'text-muted-foreground'
          )}>
            {track.name}
          </h3>
          <p className={cn(
            'text-xs md:text-sm',
            isUnlocked ? 'text-muted-foreground' : 'text-muted-foreground/60'
          )}>
            {track.subtitle} • {track.lessonsCount} aulas
          </p>
        </div>
        {isUnlocked && progress && (
          <div className="text-right">
            <span className="text-sm font-bold text-primary">{progress.progressPercent}%</span>
            <p className="text-xs text-muted-foreground">
              {progress.lessons.filter(l => l.status === 'completed').length}/{track.lessonsCount}
            </p>
          </div>
        )}
        {!isUnlocked && (
          <Lock className="w-5 h-5 text-muted-foreground" />
        )}
      </div>

      {/* Path with nodes */}
      {isUnlocked ? (
        <div className="relative pl-4 pr-4">
          {/* Connecting path line */}
          <div className="absolute left-1/2 top-0 bottom-0 w-1 bg-gradient-to-b from-primary/30 via-primary/20 to-primary/10 -translate-x-1/2" />
          
          {/* Lesson nodes */}
          <div className="relative space-y-8">
            {lessons.map((lesson, index) => (
              <div key={lesson.id} className="relative">
                {/* Curved connector */}
                {index > 0 && (
                  <svg
                    className="absolute top-0 left-0 w-full h-8 -mt-8 pointer-events-none"
                    viewBox="0 0 200 30"
                    preserveAspectRatio="none"
                  >
                    <path
                      d={getNodePosition(index) === 'left' 
                        ? 'M 150 0 Q 100 15 50 30'
                        : getNodePosition(index) === 'right'
                        ? 'M 50 0 Q 100 15 150 30'
                        : 'M 100 0 L 100 30'}
                      stroke="hsl(var(--primary) / 0.3)"
                      strokeWidth="2"
                      fill="none"
                      strokeDasharray="4 4"
                    />
                  </svg>
                )}
                
                <MapNode
                  lessonNumber={lesson.order}
                  title={lesson.title}
                  status={getNodeStatus(lesson)}
                  xpReward={lesson.xpReward}
                  onClick={() => handleNodeClick(lesson)}
                  position={getNodePosition(index)}
                  isFirst={index === 0}
                  isLast={index === lessons.length - 1}
                />
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Locked track preview */
        <motion.button
          onClick={handleLockedTrackClick}
          className="w-full p-6 rounded-xl border-2 border-dashed border-muted-foreground/20 bg-muted/20 text-center group hover:border-muted-foreground/40 transition-colors"
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
        >
          <div className="flex flex-col items-center gap-2">
            <div className="flex gap-2 opacity-40">
              {[1, 2, 3].map((i) => (
                <div key={i} className="w-8 h-8 rounded-full bg-muted" />
              ))}
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              Continue sua jornada para desbloquear
            </p>
            <div className="flex items-center gap-1 text-xs text-primary group-hover:gap-2 transition-all">
              <span>Ver requisitos</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        </motion.button>
      )}
    </motion.div>
  );
}
