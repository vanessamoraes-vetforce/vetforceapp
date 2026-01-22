import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { AppHeader } from "@/components/layout/AppHeader";
import { AnimatedProgress } from "@/components/ui/animated-progress";
import { AnimatedButton } from "@/components/ui/animated-button";
import { StreakDisplay } from "@/components/ui/streak-display";
import { Button } from "@/components/ui/button";
import { AvatarSelector } from "@/components/AvatarSelector";
import { AccountSettings } from "@/components/profile/AccountSettings";
import { useAuth } from "@/hooks/useAuth";
import { useProgress } from "@/hooks/useProgress";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { TRACKS, TrackId } from "@/constants/tracks";
import { LEVELS, getLevelFromXP, getNextLevel } from "@/constants/limits";
import { getAvatarImage, AvatarKey } from "@/constants/avatars";
import { 
  Trophy, Star, Flame, Target, Award, BookOpen, 
  Calendar, TrendingUp, Medal, Crown, Edit2, Check,
  ChevronRight, Zap, Shield, Clock, Settings
} from "lucide-react";

import badgeBronze from "@/assets/badge-bronze.png";
import badgeSilver from "@/assets/badge-silver.png";
import badgeGold from "@/assets/badge-gold.png";

const Profile = () => {
  const { profile, user } = useAuth();
  const { tracks, totalXp, level, streakDays, weeklyXp, isLoading } = useProgress();
  const { toast } = useToast();
  
  const [isEditingName, setIsEditingName] = useState(false);
  const [displayName, setDisplayName] = useState(profile?.display_name || "");
  const [showAvatarSelector, setShowAvatarSelector] = useState(false);
  const [achievements, setAchievements] = useState<any[]>([]);
  const [certificates, setCertificates] = useState<any[]>([]);

  // Use global state with fallback to profile
  const userXP = totalXp || profile?.total_xp || 0;
  const userLevel = level || profile?.level || 1;
  const userStreak = streakDays || profile?.streak_days || 0;
  const userWeeklyXP = weeklyXp || profile?.weekly_xp || 0;

  const currentLevelData = getLevelFromXP(userXP);
  const nextLevelData = getNextLevel(userLevel);
  const xpForNextLevel = nextLevelData?.minXP || userXP + 500;
  const xpProgress = nextLevelData 
    ? ((userXP - currentLevelData.minXP) / (nextLevelData.minXP - currentLevelData.minXP)) * 100 
    : 100;

  // Calculate stats
  const completedTracks = Object.values(tracks).filter(t => t.status === 'completed').length;
  const totalLessonsCompleted = Object.values(tracks).reduce((acc, t) => 
    acc + t.lessons.filter(l => l.status === 'completed').length, 0
  );
  const inProgressTracks = Object.values(tracks).filter(t => t.status === 'in_progress').length;

  // Fetch achievements and certificates
  useEffect(() => {
    if (user) {
      fetchUserData();
    }
  }, [user]);

  useEffect(() => {
    if (profile?.display_name) {
      setDisplayName(profile.display_name);
    }
  }, [profile?.display_name]);

  const fetchUserData = async () => {
    // Fetch achievements
    const { data: achievementsData } = await supabase
      .from('user_achievements')
      .select(`
        *,
        achievement:achievements_catalog(*)
      `)
      .eq('user_id', user?.id);
    
    if (achievementsData) {
      setAchievements(achievementsData);
    }

    // Fetch certificates
    const { data: certsData } = await supabase
      .from('user_certificates')
      .select('*')
      .eq('user_id', user?.id);
    
    if (certsData) {
      setCertificates(certsData);
    }
  };

  const handleSaveName = async () => {
    if (!displayName.trim()) return;

    const { error } = await supabase
      .from('profiles')
      .update({ display_name: displayName.trim() })
      .eq('user_id', user?.id);

    if (error) {
      toast({
        title: "Erro ao salvar",
        description: "Não foi possível atualizar seu nome.",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Nome atualizado!",
        description: "Seu nome foi alterado com sucesso.",
      });
      setIsEditingName(false);
    }
  };

  const handleAvatarSelect = async (avatarKey: AvatarKey) => {
    const { error } = await supabase
      .from('profiles')
      .update({ avatar_key: avatarKey })
      .eq('user_id', user?.id);

    if (error) {
      toast({
        title: "Erro ao salvar",
        description: "Não foi possível atualizar seu avatar.",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Avatar atualizado!",
        description: "Seu avatar foi alterado com sucesso.",
      });
      setShowAvatarSelector(false);
    }
  };

  const statCards = [
    { 
      icon: Zap, 
      label: "XP Total", 
      value: userXP.toLocaleString(), 
      color: "text-accent",
      bgColor: "bg-accent/10"
    },
    { 
      icon: Star, 
      label: "Nível", 
      value: userLevel, 
      subtitle: currentLevelData.title,
      color: "text-primary",
      bgColor: "bg-primary/10"
    },
    { 
      icon: Flame, 
      label: "Sequência", 
      value: `${userStreak} dias`, 
      color: "text-orange-500",
      bgColor: "bg-orange-500/10"
    },
    { 
      icon: TrendingUp, 
      label: "XP Semanal", 
      value: userWeeklyXP.toLocaleString(), 
      color: "text-success",
      bgColor: "bg-success/10"
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      
      {/* Avatar Selector Modal */}
      {showAvatarSelector && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-card rounded-2xl p-6 max-w-md w-full max-h-[80vh] overflow-y-auto"
          >
            <h3 className="text-xl font-bold mb-4">Escolha seu Avatar</h3>
            <AvatarSelector 
              selectedAvatar={(profile?.avatar_key as AvatarKey) || 'golden-retriever'}
              onSelect={handleAvatarSelect}
            />
            <Button 
              variant="outline" 
              className="w-full mt-4"
              onClick={() => setShowAvatarSelector(false)}
            >
              Cancelar
            </Button>
          </motion.div>
        </div>
      )}

      <main className="vetforce-container py-8">
        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="vetforce-card mb-8"
        >
          <div className="flex flex-col md:flex-row items-center gap-6">
            {/* Avatar */}
            <div className="relative group">
              <div className="w-28 h-28 rounded-2xl overflow-hidden border-4 border-primary/20 shadow-vetforce">
                <img 
                  src={getAvatarImage(profile?.avatar_key)} 
                  alt="Seu avatar" 
                  className="w-full h-full object-cover"
                />
              </div>
              <button
                onClick={() => setShowAvatarSelector(true)}
                className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center shadow-lg hover:bg-primary/90 transition-colors"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              
              {/* Level badge */}
              <div className="absolute -top-2 -left-2 w-10 h-10 rounded-full bg-accent text-white flex items-center justify-center font-bold text-sm shadow-lg">
                {userLevel}
              </div>
            </div>

            {/* User Info */}
            <div className="flex-1 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-2 mb-1">
                {isEditingName ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="px-3 py-1 rounded-lg border border-border bg-background text-foreground text-xl font-bold"
                      autoFocus
                    />
                    <Button size="icon" variant="ghost" onClick={handleSaveName}>
                      <Check className="w-4 h-4" />
                    </Button>
                  </div>
                ) : (
                  <>
                    <h1 className="text-2xl font-bold text-foreground">
                      {profile?.display_name || "Treinador"}
                    </h1>
                    <button 
                      onClick={() => setIsEditingName(true)}
                      className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
              
              <p className="text-muted-foreground mb-2">{profile?.email}</p>
              
              <div className="flex items-center justify-center md:justify-start gap-2 mb-4">
                <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
                  {currentLevelData.title}
                </span>
                <span className="px-3 py-1 rounded-full bg-accent/10 text-accent text-sm font-medium capitalize">
                  Plano {profile?.plan || 'free'}
                </span>
              </div>

              {/* XP Progress to next level */}
              <div className="max-w-sm mx-auto md:mx-0">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">Progresso para Nível {userLevel + 1}</span>
                  <span className="font-medium">{userXP}/{xpForNextLevel} XP</span>
                </div>
                <AnimatedProgress value={xpProgress} className="h-3" />
              </div>
            </div>

            {/* Streak Display */}
            <div className="flex flex-col items-center">
              <StreakDisplay days={userStreak} size="lg" />
              <p className="text-xs text-muted-foreground mt-2">Dias consecutivos</p>
            </div>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {statCards.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="vetforce-card text-center"
            >
              <div className={`w-12 h-12 rounded-xl ${stat.bgColor} ${stat.color} flex items-center justify-center mx-auto mb-3`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <p className="text-2xl font-bold text-foreground">{stat.value}</p>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
              {stat.subtitle && (
                <p className="text-xs text-primary mt-1">{stat.subtitle}</p>
              )}
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Progress Overview */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="vetforce-card"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary" />
                Progresso nas Trilhas
              </h2>
              <Link to="/tracks" className="text-sm text-primary hover:underline">
                Ver todas
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="text-center p-4 rounded-xl bg-success/10">
                <p className="text-2xl font-bold text-success">{completedTracks}</p>
                <p className="text-xs text-muted-foreground">Concluídas</p>
              </div>
              <div className="text-center p-4 rounded-xl bg-primary/10">
                <p className="text-2xl font-bold text-primary">{inProgressTracks}</p>
                <p className="text-xs text-muted-foreground">Em andamento</p>
              </div>
              <div className="text-center p-4 rounded-xl bg-accent/10">
                <p className="text-2xl font-bold text-accent">{totalLessonsCompleted}</p>
                <p className="text-xs text-muted-foreground">Aulas feitas</p>
              </div>
            </div>

            <div className="space-y-3">
              {Object.entries(tracks)
                .filter(([_, t]) => t.status !== 'not_started')
                .slice(0, 4)
                .map(([trackId, trackData]) => {
                  const track = TRACKS[trackId as TrackId];
                  if (!track) return null;
                  
                  return (
                    <Link
                      key={trackId}
                      to={`/tracks/${trackId}`}
                      className="flex items-center gap-3 p-3 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors"
                    >
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${
                        trackData.status === 'completed' 
                          ? 'bg-success text-white' 
                          : 'bg-primary text-white'
                      }`}>
                        {trackData.status === 'completed' ? '✓' : trackId}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground text-sm truncate">{track.name}</p>
                        <div className="flex items-center gap-2">
                          <AnimatedProgress value={trackData.progressPercent} className="h-1.5 flex-1" />
                          <span className="text-xs text-muted-foreground">{trackData.progressPercent}%</span>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    </Link>
                  );
                })}
            </div>
          </motion.div>

          {/* Achievements & Certificates */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            {/* Certificates */}
            <div className="vetforce-card">
              <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
                <Award className="w-5 h-5 text-accent" />
                Certificados
              </h2>

              {certificates.length > 0 ? (
                <div className="space-y-3">
                  {certificates.map((cert) => (
                    <div key={cert.id} className="flex items-center gap-3 p-3 rounded-xl bg-accent/5 border border-accent/20">
                      <img 
                        src={cert.certificate_type === 'master' ? badgeGold : 
                             cert.certificate_type === 'premium' ? badgeSilver : badgeBronze} 
                        alt={cert.certificate_type}
                        className="w-12 h-12 object-contain"
                      />
                      <div>
                        <p className="font-medium text-foreground capitalize">
                          Certificação {cert.certificate_type}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Código: {cert.certificate_code}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Shield className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p className="text-sm">Complete trilhas para ganhar certificados</p>
                  <Link to="/tracks">
                    <AnimatedButton variant="outline" size="sm" className="mt-3">
                      Ver Trilhas
                    </AnimatedButton>
                  </Link>
                </div>
              )}
            </div>

            {/* Achievements */}
            <div className="vetforce-card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Medal className="w-5 h-5 text-primary" />
                  Conquistas
                </h2>
                <Link to="/achievements" className="text-sm text-primary hover:underline">
                  Ver todas
                </Link>
              </div>

              {achievements.length > 0 ? (
                <div className="grid grid-cols-3 gap-3">
                  {achievements.slice(0, 6).map((ach) => (
                    <div 
                      key={ach.id} 
                      className="text-center p-3 rounded-xl bg-primary/5 border border-primary/20"
                    >
                      <div className={`w-12 h-12 rounded-full mx-auto mb-2 flex items-center justify-center ${
                        ach.achievement?.tier === 'gold' || ach.achievement?.tier === 'master' ? 'bg-yellow-500/20 text-yellow-600' :
                        ach.achievement?.tier === 'silver' ? 'bg-gray-400/20 text-gray-500' :
                        'bg-amber-600/20 text-amber-700'
                      }`}>
                        <Trophy className="w-6 h-6" />
                      </div>
                      <p className="text-xs font-medium text-foreground truncate">
                        {ach.achievement?.name || 'Conquista'}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Trophy className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p className="text-sm">Suas conquistas aparecerão aqui</p>
                  <Link to="/achievements">
                    <AnimatedButton variant="outline" size="sm" className="mt-3">
                      Ver Todas as Conquistas
                    </AnimatedButton>
                  </Link>
                </div>
              )}

              {achievements.length > 6 && (
                <Link to="/achievements" className="block mt-4">
                  <AnimatedButton variant="outline" className="w-full">
                    Ver Mais {achievements.length - 6} Conquistas
                  </AnimatedButton>
                </Link>
              )}
            </div>

            {/* Account Info */}
            <div className="vetforce-card">
              <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
                <Clock className="w-5 h-5 text-muted-foreground" />
                Informações da Conta
              </h2>
              
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">E-mail</span>
                  <span className="text-foreground">{profile?.email || '-'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Plano atual</span>
                  <span className="text-foreground capitalize">{profile?.plan || 'Free'}</span>
                </div>
                {profile?.trial_ends_at && new Date(profile.trial_ends_at) > new Date() && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Trial até</span>
                    <span className="text-accent">
                      {new Date(profile.trial_ends_at).toLocaleDateString('pt-BR')}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Account Settings Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8"
        >
          <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
            <Settings className="w-5 h-5 text-muted-foreground" />
            Configurações da Conta
          </h2>
          <AccountSettings />
        </motion.div>

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-12 pt-8 border-t border-border"
        >
          <p className="text-muted-foreground mb-4">
            Pronto para continuar sua jornada?
          </p>
          <Link to="/tracks">
            <AnimatedButton variant="hero">
              <BookOpen className="w-4 h-4 mr-2" />
              Voltar para as Trilhas
            </AnimatedButton>
          </Link>
        </motion.div>
      </main>
    </div>
  );
};

export default Profile;
