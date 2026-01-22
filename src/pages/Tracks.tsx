import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AppHeader } from '@/components/layout/AppHeader';
import { AnimatedButton } from '@/components/ui/animated-button';
import { AnimatedProgress } from '@/components/ui/animated-progress';
import { Button } from '@/components/ui/button';
import { TRACKS, TRACK_ORDER, GUIDES, TrackId } from '@/constants/tracks';
import { PLAN_LIMITS } from '@/constants/limits';
import { useAuth } from '@/hooks/useAuth';
import { useProgress } from '@/hooks/useProgress';
import { ROUTES } from '@/lib/navigation';
import { Lock, CheckCircle2, Clock, BookOpen, ChevronRight, Play, Trophy } from 'lucide-react';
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

const Tracks = () => {
  const { profile, isOwner } = useAuth();
  const navigate = useNavigate();
  const { getTrackProgress, isHydrated } = useProgress();
  const userPlan = profile?.plan ?? 'free';
  const limits = PLAN_LIMITS[userPlan];

  const canAccessTrack = (trackId: TrackId) => {
    if (isOwner) return true;
    return limits.tracksAccess.includes(trackId);
  };

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      
      <main className="vetforce-container py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Trilhas de Aprendizado</h1>
          <p className="text-muted-foreground">
            Evolua do iniciante ao condutor avançado. Cada trilha te prepara para a próxima.
          </p>
        </div>

        {/* Tracks Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {TRACK_ORDER.map((trackId, index) => {
            const track = TRACKS[trackId];
            const guide = GUIDES[track.guide];
            const hasAccess = canAccessTrack(trackId);
            
            // Get real progress from useProgress hook
            const trackProgress = getTrackProgress(trackId);
            const progressPercent = trackProgress?.progressPercent || 0;
            const completedLessons = trackProgress?.lessons.filter(l => l.status === 'completed').length || 0;
            const isCompleted = trackProgress?.status === 'completed';
            const isInProgress = trackProgress?.status === 'in_progress';

            return (
              <motion.div
                key={trackId}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`vetforce-card-hover relative overflow-hidden ${!hasAccess ? 'opacity-60' : ''}`}
              >
                {/* Track letter badge */}
                <div className="absolute top-4 right-4 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-lg">
                  {trackId}
                </div>

                {/* Status indicator */}
                {!hasAccess && (
                  <div className="absolute top-4 left-4">
                    <Lock className="w-5 h-5 text-muted-foreground" />
                  </div>
                )}
                {isCompleted && (
                  <div className="absolute top-4 left-4">
                    <CheckCircle2 className="w-5 h-5 text-success" />
                  </div>
                )}

                {/* Guide avatar */}
                <div className="flex items-start gap-4 mb-4">
                  <img
                    src={guideImages[track.guide]}
                    alt={guide.name}
                    className="w-16 h-16 rounded-xl object-contain bg-secondary/50"
                  />
                  <div className="flex-1 min-w-0 pr-12">
                    <h3 className="font-bold text-foreground text-lg leading-tight mb-1">
                      {track.name}
                    </h3>
                    <p className="text-sm text-primary font-medium">{track.subtitle}</p>
                  </div>
                </div>

                {/* Description */}
                <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                  {track.description}
                </p>

                {/* Meta info */}
                <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
                  <div className="flex items-center gap-1">
                    <BookOpen className="w-4 h-4" />
                    <span>{track.lessonsCount} aulas</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>{track.estimatedHours}h</span>
                  </div>
                </div>

                {/* Progress bar - shows real progress from database */}
                {hasAccess && (isInProgress || isCompleted) && (
                  <div className="mb-4">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-medium">{progressPercent}% concluído</span>
                      <span className="text-muted-foreground">{completedLessons}/{track.lessonsCount} aulas</span>
                    </div>
                    <AnimatedProgress value={progressPercent} className="h-2" />
                  </div>
                )}

                {/* Certification badge */}
                {track.certification && (
                  <div className="mb-4">
                    <span className={`vetforce-badge ${
                      track.certification === 'Essencial' ? 'vetforce-badge-bronze' :
                      track.certification === 'Premium' ? 'vetforce-badge-silver' :
                      'vetforce-badge-gold'
                    }`}>
                      <Trophy className="w-3 h-3" />
                      Certificação {track.certification}
                    </span>
                  </div>
                )}

                {/* CTA */}
                {hasAccess ? (
                  <AnimatedButton 
                    className="w-full"
                    variant={isCompleted ? "outline" : "default"}
                    onClick={() => navigate(ROUTES.TRACK(trackId))}
                  >
                    {isCompleted ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 mr-2" />
                        Revisar
                      </>
                    ) : isInProgress ? (
                      <>
                        <Play className="w-4 h-4 mr-2" />
                        Continuar
                      </>
                    ) : (
                      <>
                        Começar Trilha
                        <ChevronRight className="w-4 h-4 ml-2" />
                      </>
                    )}
                  </AnimatedButton>
                ) : (
                  <Button variant="outline" className="w-full" disabled>
                    <Lock className="w-4 h-4 mr-2" />
                    Upgrade para acessar
                  </Button>
                )}

                {/* Guide tip */}
                <div className="mt-4 pt-4 border-t border-border">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="font-medium text-primary">{guide.name}:</span>
                    <span>"{guide.personality}"</span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Upgrade CTA for free users */}
        {!isOwner && userPlan === 'free' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-12 text-center"
          >
            <div className="inline-block p-8 rounded-2xl bg-gradient-to-r from-primary/5 via-accent/10 to-primary/5 border border-accent/20">
              <h3 className="text-xl font-bold text-foreground mb-2">
                Desbloqueie Todas as Trilhas
              </h3>
              <p className="text-muted-foreground mb-4">
                Faça upgrade para acessar todo o conteúdo e conquistar suas certificações.
              </p>
              <Link to="/#planos">
                <AnimatedButton variant="hero" size="lg">
                  Ver Planos
                </AnimatedButton>
              </Link>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
};

export default Tracks;
