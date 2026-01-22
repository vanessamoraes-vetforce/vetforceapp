import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { XP_VALUES, getLevelFromXP } from '@/constants/limits';
import { TRACKS, TrackId } from '@/constants/tracks';

// ===== TIPOS =====
export interface LessonProgressData {
  lessonId: string;
  status: 'not_started' | 'in_progress' | 'completed';
  completedAt?: string;
}

export interface TrackProgressData {
  trackId: string;
  status: 'not_started' | 'in_progress' | 'completed';
  lessons: LessonProgressData[];
  progressPercent: number;
  completedAt?: string;
  lastLessonId?: string;
}

export interface UserProgressState {
  userId: string;
  tracks: Record<string, TrackProgressData>;
  totalXp: number;
  weeklyXp: number;
  level: number;
  streakDays: number;
  lastActivityDate: string | null;
  isLoading: boolean;
  isHydrated: boolean;
}

interface ProgressContextValue extends UserProgressState {
  // Actions
  completeLesson: (trackId: string, lessonId: string, xpReward: number) => Promise<boolean>;
  checkTrackCompletion: (trackId: string, totalLessons: number) => boolean;
  getLessonProgress: (lessonId: string) => LessonProgressData | null;
  getTrackProgress: (trackId: string) => TrackProgressData | null;
  refreshProgress: () => Promise<void>;
  updateStreak: () => Promise<void>;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

// ===== PROVIDER =====
export function ProgressProvider({ children }: { children: ReactNode }) {
  const { user, profile } = useAuth();
  
  const [state, setState] = useState<UserProgressState>({
    userId: '',
    tracks: {},
    totalXp: 0,
    weeklyXp: 0,
    level: 1,
    streakDays: 0,
    lastActivityDate: null,
    isLoading: true,
    isHydrated: false,
  });

  // ===== HYDRATE PROGRESS FROM DATABASE =====
  const hydrateProgress = useCallback(async () => {
    if (!user) return;
    
    setState(prev => ({ ...prev, isLoading: true }));

    try {
      // Fetch all lesson progress
      const { data: lessonData, error: lessonError } = await supabase
        .from('user_lesson_progress')
        .select('*')
        .eq('user_id', user.id);

      if (lessonError) throw lessonError;

      // Fetch all track progress
      const { data: trackData, error: trackError } = await supabase
        .from('user_track_progress')
        .select('*')
        .eq('user_id', user.id);

      if (trackError) throw trackError;

      // Build tracks state
      const tracksState: Record<string, TrackProgressData> = {};

      // Initialize all tracks
      Object.keys(TRACKS).forEach((trackId) => {
        tracksState[trackId] = {
          trackId,
          status: 'not_started',
          lessons: [],
          progressPercent: 0,
        };
      });

      // Fill in track progress from database
      trackData?.forEach((tp) => {
        if (tracksState[tp.track_id]) {
          tracksState[tp.track_id] = {
            ...tracksState[tp.track_id],
            status: tp.completed_at ? 'completed' : tp.percent_complete > 0 ? 'in_progress' : 'not_started',
            progressPercent: tp.percent_complete,
            completedAt: tp.completed_at || undefined,
            lastLessonId: tp.last_lesson_id || undefined,
          };
        }
      });

      // Fill in lesson progress
      lessonData?.forEach((lp) => {
        const trackId = lp.lesson_id.charAt(0);
        if (tracksState[trackId]) {
          tracksState[trackId].lessons.push({
            lessonId: lp.lesson_id,
            status: lp.completed ? 'completed' : 'in_progress',
            completedAt: lp.completed_at || undefined,
          });
        }
      });

      setState({
        userId: user.id,
        tracks: tracksState,
        totalXp: profile?.total_xp ?? 0,
        weeklyXp: profile?.weekly_xp ?? 0,
        level: profile?.level ?? 1,
        streakDays: profile?.streak_days ?? 0,
        lastActivityDate: profile?.last_activity_date ?? null,
        isLoading: false,
        isHydrated: true,
      });
    } catch (error) {
      console.error('Error hydrating progress:', error);
      setState(prev => ({ ...prev, isLoading: false, isHydrated: true }));
    }
  }, [user, profile]);

  // Hydrate on mount and when user changes
  useEffect(() => {
    if (user) {
      hydrateProgress();
    } else {
      setState({
        userId: '',
        tracks: {},
        totalXp: 0,
        weeklyXp: 0,
        level: 1,
        streakDays: 0,
        lastActivityDate: null,
        isLoading: false,
        isHydrated: false,
      });
    }
  }, [user?.id, hydrateProgress]);

  // ===== COMPLETE LESSON =====
  const completeLesson = useCallback(async (trackId: string, lessonId: string, xpReward: number): Promise<boolean> => {
    if (!user) return false;

    try {
      // 1. Mark lesson as completed in database
      const { error: lessonError } = await supabase
        .from('user_lesson_progress')
        .upsert({
          user_id: user.id,
          lesson_id: lessonId,
          completed: true,
          completed_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }, {
          onConflict: 'user_id,lesson_id',
        });

      if (lessonError) throw lessonError;

      // 2. Calculate new progress for track
      const track = TRACKS[trackId as TrackId];
      const totalLessons = track?.lessonsCount || 7;

      // Get all completed lessons for this track
      const { data: completedLessons } = await supabase
        .from('user_lesson_progress')
        .select('lesson_id')
        .eq('user_id', user.id)
        .like('lesson_id', `${trackId}%`)
        .eq('completed', true);

      const completedCount = completedLessons?.length || 0;
      const progressPercent = Math.round((completedCount / totalLessons) * 100);
      const isTrackCompleted = completedCount >= totalLessons;

      // 3. Update track progress in database
      const { error: trackError } = await supabase
        .from('user_track_progress')
        .upsert({
          user_id: user.id,
          track_id: trackId,
          percent_complete: progressPercent,
          last_lesson_id: lessonId,
          completed_at: isTrackCompleted ? new Date().toISOString() : null,
          updated_at: new Date().toISOString(),
        }, {
          onConflict: 'user_id,track_id',
        });

      if (trackError) throw trackError;

      // 4. Update XP and level in profile
      const newTotalXp = (state.totalXp || 0) + xpReward + (isTrackCompleted ? XP_VALUES.trackCompleted : 0);
      const newWeeklyXp = (state.weeklyXp || 0) + xpReward + (isTrackCompleted ? XP_VALUES.trackCompleted : 0);
      const newLevel = getLevelFromXP(newTotalXp).level;

      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          total_xp: newTotalXp,
          weekly_xp: newWeeklyXp,
          level: newLevel,
          last_activity_date: new Date().toISOString().split('T')[0],
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', user.id);

      if (profileError) throw profileError;

      // 5. Update local state immediately
      setState(prev => {
        const updatedTracks = { ...prev.tracks };
        
        if (!updatedTracks[trackId]) {
          updatedTracks[trackId] = {
            trackId,
            status: 'in_progress',
            lessons: [],
            progressPercent: 0,
          };
        }

        // Update or add lesson
        const existingLessonIndex = updatedTracks[trackId].lessons.findIndex(l => l.lessonId === lessonId);
        const lessonProgress: LessonProgressData = {
          lessonId,
          status: 'completed',
          completedAt: new Date().toISOString(),
        };

        if (existingLessonIndex >= 0) {
          updatedTracks[trackId].lessons[existingLessonIndex] = lessonProgress;
        } else {
          updatedTracks[trackId].lessons.push(lessonProgress);
        }

        updatedTracks[trackId].progressPercent = progressPercent;
        updatedTracks[trackId].lastLessonId = lessonId;
        updatedTracks[trackId].status = isTrackCompleted ? 'completed' : 'in_progress';
        if (isTrackCompleted) {
          updatedTracks[trackId].completedAt = new Date().toISOString();
        }

        return {
          ...prev,
          tracks: updatedTracks,
          totalXp: newTotalXp,
          weeklyXp: newWeeklyXp,
          level: newLevel,
          lastActivityDate: new Date().toISOString().split('T')[0],
        };
      });

      return true;
    } catch (error) {
      console.error('Error completing lesson:', error);
      return false;
    }
  }, [user, state.totalXp, state.weeklyXp]);

  // ===== CHECK TRACK COMPLETION =====
  const checkTrackCompletion = useCallback((trackId: string, totalLessons: number): boolean => {
    const trackProgress = state.tracks[trackId];
    if (!trackProgress) return false;
    
    const completedLessons = trackProgress.lessons.filter(l => l.status === 'completed').length;
    return completedLessons >= totalLessons;
  }, [state.tracks]);

  // ===== GET LESSON PROGRESS =====
  const getLessonProgress = useCallback((lessonId: string): LessonProgressData | null => {
    const trackId = lessonId.charAt(0);
    const trackProgress = state.tracks[trackId];
    if (!trackProgress) return null;
    
    return trackProgress.lessons.find(l => l.lessonId === lessonId) || null;
  }, [state.tracks]);

  // ===== GET TRACK PROGRESS =====
  const getTrackProgress = useCallback((trackId: string): TrackProgressData | null => {
    return state.tracks[trackId] || null;
  }, [state.tracks]);

  // ===== UPDATE STREAK =====
  const updateStreak = useCallback(async () => {
    if (!user) return;

    const today = new Date().toISOString().split('T')[0];
    const lastActivity = state.lastActivityDate;

    if (lastActivity === today) return; // Already updated today

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    let newStreak = state.streakDays;

    if (lastActivity === yesterdayStr) {
      // Consecutive day
      newStreak += 1;
    } else if (lastActivity !== today) {
      // Streak broken
      newStreak = 1;
    }

    const { error } = await supabase
      .from('profiles')
      .update({
        streak_days: newStreak,
        last_activity_date: today,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', user.id);

    if (!error) {
      setState(prev => ({
        ...prev,
        streakDays: newStreak,
        lastActivityDate: today,
      }));
    }
  }, [user, state.lastActivityDate, state.streakDays]);

  // ===== REFRESH =====
  const refreshProgress = useCallback(async () => {
    await hydrateProgress();
  }, [hydrateProgress]);

  const value: ProgressContextValue = {
    ...state,
    completeLesson,
    checkTrackCompletion,
    getLessonProgress,
    getTrackProgress,
    refreshProgress,
    updateStreak,
  };

  return (
    <ProgressContext.Provider value={value}>
      {children}
    </ProgressContext.Provider>
  );
}

// ===== HOOK =====
export function useProgress() {
  const context = useContext(ProgressContext);
  if (!context) {
    throw new Error('useProgress must be used within a ProgressProvider');
  }
  return context;
}
