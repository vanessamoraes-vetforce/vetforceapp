import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useProgress } from '@/hooks/useProgress';
import { TRACKS, TRACK_ORDER, TrackId, getLessonsByTrack, TRACK_A_LESSONS } from '@/constants/tracks';
import { MapHeader } from './MapHeader';
import { MapMascot } from './MapMascot';
import { MapTrackSection } from './MapTrackSection';
import { Loader2 } from 'lucide-react';

export function MapHome() {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const { tracks, totalXp, streakDays, level, isLoading, isHydrated } = useProgress();

  // Check if a track is unlocked based on prerequisites
  const isTrackUnlocked = (trackId: TrackId): boolean => {
    // Track A is always unlocked
    if (trackId === 'A') return true;

    const track = TRACKS[trackId];
    if (!track.prerequisites || track.prerequisites.length === 0) return true;

    // Check if all prerequisites are completed
    return track.prerequisites.every((prereqId) => {
      const prereqProgress = tracks[prereqId];
      return prereqProgress?.status === 'completed';
    });
  };

  // Get lessons for a track
  const getTrackLessons = (trackId: TrackId) => {
    if (trackId === 'A') return TRACK_A_LESSONS;
    // For other tracks, return empty for now (they're locked)
    return getLessonsByTrack(trackId);
  };

  if (isLoading || !isHydrated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const trackAProgress = tracks['A'];
  const progressPercent = trackAProgress?.progressPercent || 0;

  return (
    <div className="min-h-screen bg-gradient-hero">
      <MapHeader
        displayName={profile?.display_name}
        avatarUrl={profile?.avatar_url}
        totalXp={totalXp}
        streakDays={streakDays}
        level={level}
      />

      <main className="max-w-lg mx-auto px-4 py-6">
        {/* Mascot Section */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <MapMascot
            guideType="border-collie"
            streakDays={streakDays}
            totalXp={totalXp}
            progressPercent={progressPercent}
          />
        </motion.div>

        {/* Overall Progress */}
        <motion.div
          className="mb-8 p-4 rounded-xl bg-card border border-border"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-semibold text-foreground">Sua Jornada</h2>
            <span className="text-sm text-muted-foreground">
              {TRACK_ORDER.filter(id => tracks[id]?.status === 'completed').length}/{TRACK_ORDER.length} trilhas
            </span>
          </div>
          <div className="vetforce-progress">
            <motion.div
              className="vetforce-progress-bar"
              initial={{ width: 0 }}
              animate={{ 
                width: `${(TRACK_ORDER.filter(id => tracks[id]?.status === 'completed').length / TRACK_ORDER.length) * 100}%` 
              }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            />
          </div>
        </motion.div>

        {/* Track Sections */}
        <div className="space-y-12">
          {TRACK_ORDER.map((trackId, index) => {
            const track = TRACKS[trackId];
            const lessons = getTrackLessons(trackId);
            const progress = tracks[trackId] || null;
            const isUnlocked = isTrackUnlocked(trackId);

            return (
              <MapTrackSection
                key={trackId}
                track={track}
                lessons={lessons}
                progress={progress}
                isUnlocked={isUnlocked}
                trackIndex={index}
              />
            );
          })}
        </div>

        {/* Bottom padding for scroll */}
        <div className="h-24" />
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur-sm border-t border-border">
        <div className="max-w-lg mx-auto px-4 py-2">
          <div className="flex items-center justify-around">
            <NavButton icon="🗺️" label="Mapa" isActive onClick={() => {}} />
            <NavButton icon="📊" label="Ranking" onClick={() => navigate('/ranking')} />
            <NavButton icon="🏆" label="Conquistas" onClick={() => navigate('/achievements')} />
            <NavButton icon="👤" label="Perfil" onClick={() => navigate('/profile')} />
          </div>
        </div>
      </nav>
    </div>
  );
}

interface NavButtonProps {
  icon: string;
  label: string;
  isActive?: boolean;
  onClick: () => void;
}

function NavButton({ icon, label, isActive, onClick }: NavButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
        isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
      }`}
    >
      <span className="text-xl">{icon}</span>
      <span className="text-xs font-medium">{label}</span>
    </button>
  );
}
