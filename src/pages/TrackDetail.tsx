import { useParams, Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { AppHeader } from '@/components/layout/AppHeader';
import { AnimatedButton } from '@/components/ui/animated-button';
import { AnimatedProgress } from '@/components/ui/animated-progress';
import { TrackCompletionCelebration } from '@/components/ui/track-completion-celebration';
import { BadgeUnlock } from '@/components/ui/badge-unlock';
import { Button } from '@/components/ui/button';
import { TrackMapA } from '@/components/tracks/TrackMapA';
import { TrackMap } from '@/components/tracks/TrackMap';
import { TRACKS, TRACK_A_LESSONS, GUIDES, TrackId } from '@/constants/tracks';
import { useAuth } from '@/hooks/useAuth';
import { useProgress } from '@/hooks/useProgress';
import { ROUTES } from '@/lib/navigation';
import { useSound } from '@/hooks/useSound';
import { 
  ChevronLeft, Lock, CheckCircle2, Clock, Play, 
  RotateCcw, Trophy, BookOpen 
} from 'lucide-react';
import guideBorderCollie from '@/assets/guide-border-collie.png';
import guideLabrador from '@/assets/guide-labrador.png';
import guidePastorAlemao from '@/assets/guide-pastor-alemao.png';
import guideSrd from '@/assets/guide-srd.png';

const guideImages: Record<string, string> = {
  'border-collie': guideBorderCollie,
  'labrador': guideLabrador,
  'pastor-alemao': guidePastorAlemao,
  'srd': guideSrd,
};

const TrackDetail = () => {
  const { trackId } = useParams<{ trackId: string }>();
  const navigate = useNavigate();
  const { profile, isOwner, user } = useAuth();
  const { playSound } = useSound();
  const { getTrackProgress, getLessonProgress, isHydrated } = useProgress();

  const [showTrackCompletion, setShowTrackCompletion] = useState(false);
  const [showBadgeUnlock, setShowBadgeUnlock] = useState(false);
  const [hasShownCelebration, setHasShownCelebration] = useState(false);
  const [certificateShownFor, setCertificateShownFor] = useState<string | null>(null);

  const track = TRACKS[trackId as TrackId];
  const guide = track ? GUIDES[track.guide] : null;

  // Get lessons for this track (currently only Track A has full lessons)
  const lessons = trackId === 'A' ? TRACK_A_LESSONS : [];

  // Get progress from global state
  const trackProgress = getTrackProgress(trackId || '');
  
  // Build lesson progress map from global state
  const lessonProgress: Record<string, { completed: boolean; stepsDone: number; totalSteps: number }> = {};
  
  lessons.forEach(lesson => {
    const progress = getLessonProgress(lesson.id);
    lessonProgress[lesson.id] = {
      completed: progress?.status === 'completed',
      stepsDone: progress?.status === 'completed' ? 4 : progress ? 2 : 0,
      totalSteps: 4,
    };
  });

  // Check for track completion celebration (only on FIRST completion)
  useEffect(() => {
    if (!isHydrated || !trackProgress || hasShownCelebration) return;
    
    const totalLessons = lessons.length || track?.lessonsCount || 0;
    const completedCount = Object.values(lessonProgress).filter(p => p.completed).length;
    
    // Mostrar certificado APENAS se:
    // 1. Trilha foi concluída (todas as aulas)
    // 2. É a primeira vez mostrando (hasShownCelebration = false)
    // 3. Não foi mostrado antes para este trackId
    if (
      completedCount === totalLessons &&
      totalLessons > 0 &&
      trackProgress.status === 'completed' &&
      certificateShownFor !== trackId
    ) {
      setHasShownCelebration(true);
      setCertificateShownFor(trackId || '');
      setTimeout(() => {
        setShowTrackCompletion(true);
      }, 500);
    }
  }, [isHydrated, trackProgress, lessons.length, track?.lessonsCount, lessonProgress, hasShownCelebration, trackId, certificateShownFor]);

  if (!track) {
    return (
      <div className="min-h-screen bg-background">
        <AppHeader />
        <div className="vetforce-container py-8 text-center">
          <h1 className="text-2xl font-bold mb-4">Trilha não encontrada</h1>
          <Button onClick={() => navigate(ROUTES.TRACKS)}>Voltar para Trilhas</Button>
        </div>
      </div>
    );
  }

  const completedLessons = Object.values(lessonProgress).filter(p => p.completed).length;
  const totalLessons = lessons.length || track.lessonsCount;
  const progressPercent = trackProgress?.progressPercent || Math.round((completedLessons / totalLessons) * 100);
  const isTrackCompleted = trackProgress?.status === 'completed';

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      
      {/* Track Completion Celebration */}
      <TrackCompletionCelebration 
        show={showTrackCompletion}
        trackName={track.name}
        trackId={trackId || 'A'}
        certification={track.certification}
        userName={profile?.display_name || 'Treinador'}
        onClose={() => setShowTrackCompletion(false)}
      />

      {/* Badge Unlock */}
      <BadgeUnlock
        show={showBadgeUnlock}
        badgeName={`Mestre da Trilha ${trackId}`}
        tier="gold"
        onClose={() => setShowBadgeUnlock(false)}
        playSound={() => playSound('badge_unlock')}
      />
      <main className="vetforce-container py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link to={ROUTES.TRACKS} className="hover:text-foreground transition-colors">
            Trilhas
          </Link>
          <span>/</span>
          <span className="text-foreground font-medium">Trilha {trackId}</span>
        </div>

        {/* Track header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="vetforce-card mb-8"
        >
          <div className="flex flex-col md:flex-row gap-6">
            <img
              src={guideImages[track.guide]}
              alt={guide?.name}
              className="w-24 h-24 rounded-xl object-contain bg-secondary/50 mx-auto md:mx-0"
            />
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">
                  {trackId}
                </span>
                <span className="text-sm text-primary font-medium">{track.subtitle}</span>
              </div>
              <h1 className="text-2xl font-bold text-foreground mb-2">{track.name}</h1>
              <p className="text-muted-foreground mb-4">{track.description}</p>
              
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-4">
                <div className="flex items-center gap-1">
                  <BookOpen className="w-4 h-4" />
                  <span>{totalLessons} aulas</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  <span>{track.estimatedHours}h estimadas</span>
                </div>
                {track.certification && (
                  <div className="flex items-center gap-1">
                    <Trophy className="w-4 h-4 text-accent" />
                    <span>Certificação {track.certification}</span>
                  </div>
                )}
              </div>

              {/* Progress */}
              <div className="max-w-md">
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium">{progressPercent}% concluído</span>
                  <span className="text-muted-foreground">{completedLessons}/{totalLessons} aulas</span>
                </div>
                <AnimatedProgress value={progressPercent} className="h-3" />
                
                {/* Completion Badge */}
                {isTrackCompleted && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="mt-3 inline-flex items-center gap-2 px-3 py-2 rounded-full bg-success/10 border border-success/30"
                  >
                    <CheckCircle2 className="w-4 h-4 text-success" />
                    <span className="text-sm font-medium text-success">Trilha Concluída</span>
                  </motion.div>
                )}
              </div>
            </div>
          </div>

          {/* Guide message */}
          <div className="mt-6 p-4 rounded-xl bg-secondary/50 flex items-start gap-3">
            <img
              src={guideImages[track.guide]}
              alt={guide?.name}
              className="w-10 h-10 rounded-full object-contain bg-background"
            />
            <div>
              <p className="font-medium text-foreground">{guide?.name} diz:</p>
              <p className="text-sm text-muted-foreground">
                "{track.guide === 'border-collie' ? 'Foco e estratégia são a chave. Vamos passo a passo!' :
                  track.guide === 'labrador' ? 'O vínculo com seu cão é o mais importante. Vamos fortalecer isso juntos!' :
                  track.guide === 'pastor-alemao' ? 'Consistência e rotina trazem resultados. Não pule etapas!' :
                  'Todo cão pode aprender. Adapte-se ao seu ritmo e não desista!'}"
              </p>
            </div>
          </div>
        </motion.div>

        {/* Track Map for Track A */}
        {trackId === 'A' && lessons.length > 0 && (
          <TrackMapA lessons={lessons} trackId={trackId} />
        )}

        {/* Generic Track Map */}
        {trackId !== 'A' && lessons.length > 0 && (
          <TrackMap lessons={lessons} trackId={trackId as TrackId} />
        )}

        {/* Lessons list */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-foreground mb-4">Aulas desta Trilha</h2>
          
          {lessons.length > 0 ? (
            lessons.map((lesson, index) => {
              const progress = lessonProgress[lesson.id];
              const isCompleted = progress?.completed;
              const isAvailable = index === 0 || lessonProgress[lessons[index - 1]?.id]?.completed;
              const isLocked = !isAvailable && !isOwner;

              return (
                <motion.div
                  key={lesson.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`vetforce-card-hover flex items-center gap-4 ${isLocked ? 'opacity-60' : ''}`}
                >
                  {/* Lesson number */}
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold ${
                    isCompleted ? 'bg-success text-white' :
                    isLocked ? 'bg-muted text-muted-foreground' :
                    'bg-primary/10 text-primary'
                  }`}>
                    {isCompleted ? <CheckCircle2 className="w-6 h-6" /> : lesson.order}
                  </div>

                  {/* Lesson info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-foreground">{lesson.title}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-1">{lesson.description}</p>
                    <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                      <span>{lesson.duration} min</span>
                      <span>{lesson.xpReward} XP</span>
                      {progress && !isCompleted && (
                        <span className="text-primary">
                          {progress.stepsDone}/{progress.totalSteps} passos
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Action */}
                  {isLocked ? (
                    <Lock className="w-5 h-5 text-muted-foreground" />
                  ) : isCompleted ? (
                    <AnimatedButton 
                      variant="outline" 
                      size="sm"
                      onClick={() => navigate(ROUTES.LESSON(lesson.id))}
                    >
                      <RotateCcw className="w-4 h-4 mr-1" />
                      Rever
                    </AnimatedButton>
                  ) : (
                    <AnimatedButton 
                      size="sm"
                      onClick={() => navigate(ROUTES.LESSON(lesson.id))}
                    >
                      {progress ? (
                        <>
                          <Play className="w-4 h-4 mr-1" />
                          Continuar
                        </>
                      ) : (
                        'Iniciar'
                      )}
                    </AnimatedButton>
                  )}
                </motion.div>
              );
            })
          ) : (
            // Placeholder for tracks without full lesson content
            Array.from({ length: track.lessonsCount }).map((_, index) => (
              <div
                key={index}
                className="vetforce-card flex items-center gap-4 opacity-60"
              >
                <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center font-bold text-muted-foreground">
                  {index + 1}
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-foreground">Aula {index + 1}</h3>
                  <p className="text-sm text-muted-foreground">Conteúdo em breve...</p>
                </div>
                <Lock className="w-5 h-5 text-muted-foreground" />
              </div>
            ))
          )}
        </div>

        {/* Back button */}
        <div className="mt-8">
          <AnimatedButton variant="outline" onClick={() => navigate(ROUTES.TRACKS)}>
            <ChevronLeft className="w-4 h-4 mr-2" />
            Voltar para Trilhas
          </AnimatedButton>
        </div>
      </main>
    </div>
  );
};

export default TrackDetail;
