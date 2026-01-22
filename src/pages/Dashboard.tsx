import { Link } from "react-router-dom";
import { AnimatedButton } from "@/components/ui/animated-button";
import { AnimatedProgress } from "@/components/ui/animated-progress";
import { StreakDisplay } from "@/components/ui/streak-display";
import { 
  Flame, Trophy, Target, BookOpen, Award, Crown, 
  ChevronRight, Zap, MessageCircle, Share2, CheckCircle2, Play
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useProgress } from "@/hooks/useProgress";
import { useSound } from "@/hooks/useSound";
import { getAvatarImage } from "@/constants/avatars";
import { AvatarTip } from "@/components/AvatarTip";
import { AppHeader } from "@/components/layout/AppHeader";
import { TRACKS, TrackId } from "@/constants/tracks";
import { ROUTES } from "@/lib/navigation";

const Dashboard = () => {
  const { profile, user } = useAuth();
  const { playSound } = useSound();
  const { tracks, totalXp, level, streakDays, isLoading, isHydrated } = useProgress();

  const userXP = totalXp || profile?.total_xp || 0;
  const userLevel = level || profile?.level || 1;
  const streak = streakDays || profile?.streak_days || 0;
  const nextLevelXP = userLevel * 500;

  // Get all tracks with progress for display
  const trackProgressList = Object.entries(tracks)
    .map(([trackId, progress]) => ({
      trackId: trackId as TrackId,
      ...progress,
      trackName: TRACKS[trackId as TrackId]?.name || `Trilha ${trackId}`,
    }))
    .filter(t => t.status !== 'not_started' || t.trackId === 'A') // Always show Track A
    .sort((a, b) => {
      // Show in-progress first, then completed, then not started
      if (a.status === 'in_progress' && b.status !== 'in_progress') return -1;
      if (b.status === 'in_progress' && a.status !== 'in_progress') return 1;
      return 0;
    })
    .slice(0, 3);

  // Get the next lesson to continue
  const currentTrack = trackProgressList.find(t => t.status === 'in_progress') || trackProgressList[0];

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />

      <main className="vetforce-container py-8">
        {/* Avatar Tip */}
        <AvatarTip context="dashboard" className="mb-6" />

        {/* Welcome & Mission */}
        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2 vetforce-card-hover">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-xl overflow-hidden border-2 border-primary/20">
                <img 
                  src={getAvatarImage(profile?.avatar_key)} 
                  alt="Seu avatar" 
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1">
                <h1 className="text-xl font-bold text-foreground mb-1">
                  Olá, {profile?.display_name || 'Treinador'}! 🐕
                </h1>
                <p className="text-muted-foreground mb-4">Continue de onde parou e mantenha sua sequência.</p>
                
                {/* Progress to next level */}
                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium">Nível {userLevel}</span>
                    <span className="text-muted-foreground">{userXP}/{nextLevelXP} XP</span>
                  </div>
                  <AnimatedProgress value={(userXP / nextLevelXP) * 100} className="h-3" />
                </div>

                <div className="flex items-center gap-4 mb-4">
                  <StreakDisplay days={streak} size="md" />
                </div>

                <Link to="/tracks">
                  <AnimatedButton variant="hero">
                    Continuar Aprendendo
                    <ChevronRight className="w-4 h-4" />
                  </AnimatedButton>
                </Link>
              </div>
            </div>
          </div>

          {/* Daily Mission */}
          <div className="vetforce-card bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
            <div className="flex items-center gap-2 mb-3">
              <Target className="w-5 h-5 text-primary" />
              <span className="font-bold text-foreground">Missão do Dia</span>
            </div>
            <p className="text-sm text-muted-foreground mb-4">Complete uma aula para ganhar bônus de XP</p>
            <div className="flex items-center justify-between">
              <span className="vetforce-xp-badge">+50 XP</span>
              <span className="text-xs text-muted-foreground">0/1 aulas</span>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          {[
            { icon: BookOpen, label: "Trilhas", href: "/tracks", color: "primary" },
            { icon: MessageCircle, label: "Suporte", href: "/support", color: "accent" },
            { icon: Trophy, label: "Conquistas", href: "/achievements", color: "primary" },
            { icon: Crown, label: "Ranking", href: "/ranking", color: "accent" },
            { icon: Share2, label: "Compartilhar", href: "/achievements", color: "primary" },
          ].map((item) => (
            <Link key={item.label} to={item.href}>
              <div className="vetforce-card-hover text-center p-4 md:p-6">
                <div className={`w-10 h-10 md:w-12 md:h-12 rounded-xl mx-auto mb-2 md:mb-3 flex items-center justify-center ${
                  item.color === "primary" ? "bg-primary/10 text-primary" : "bg-accent/10 text-accent"
                }`}>
                  <item.icon className="w-5 h-5 md:w-6 md:h-6" />
                </div>
                <span className="font-medium text-foreground text-sm md:text-base">{item.label}</span>
              </div>
            </Link>
          ))}
        </div>

        {/* Recent Progress - Real data from useProgress */}
        <div className="vetforce-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold">Seu Progresso</h2>
            <Link to="/tracks" className="text-sm text-primary hover:underline">Ver tudo</Link>
          </div>
          
          <div className="space-y-4">
            {trackProgressList.length > 0 ? (
              trackProgressList.map((item) => (
                <Link 
                  key={item.trackId} 
                  to={ROUTES.TRACK(item.trackId)}
                  className="flex items-center gap-4 p-4 rounded-xl bg-secondary/50 hover:bg-secondary/70 transition-colors"
                >
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold ${
                    item.status === 'completed' 
                      ? 'bg-success text-white' 
                      : item.status === 'in_progress'
                      ? 'bg-primary text-white'
                      : 'bg-muted text-muted-foreground'
                  }`}>
                    {item.status === 'completed' ? (
                      <CheckCircle2 className="w-6 h-6" />
                    ) : (
                      item.trackId
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-foreground">
                      {item.trackName}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <AnimatedProgress value={item.progressPercent} className="h-2 flex-1" />
                      <span className="text-xs text-muted-foreground">{item.progressPercent}%</span>
                    </div>
                  </div>
                  {item.status === 'in_progress' ? (
                    <div className="flex items-center gap-1 text-primary text-sm">
                      <Play className="w-4 h-4" />
                      Continuar
                    </div>
                  ) : item.status === 'completed' ? (
                    <div className="flex items-center gap-1 text-success text-sm">
                      <CheckCircle2 className="w-4 h-4" />
                      Completa
                    </div>
                  ) : (
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  )}
                </Link>
              ))
            ) : (
              <Link 
                to="/tracks/A"
                className="flex items-center gap-4 p-4 rounded-xl bg-secondary/50 hover:bg-secondary/70 transition-colors"
              >
                <div className="w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center font-bold">
                  A
                </div>
                <div className="flex-1">
                  <p className="font-medium text-foreground">Fundamentos da Cinotecnia</p>
                  <p className="text-xs text-muted-foreground">Comece sua jornada aqui</p>
                </div>
                <AnimatedButton size="sm">
                  Começar
                  <ChevronRight className="w-4 h-4" />
                </AnimatedButton>
              </Link>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
