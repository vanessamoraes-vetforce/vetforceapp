import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { AppHeader } from "@/components/layout/AppHeader";
import { AnimatedButton } from "@/components/ui/animated-button";
import { useAuth } from "@/hooks/useAuth";
import { useProgress } from "@/hooks/useProgress";
import { supabase } from "@/integrations/supabase/client";
import { 
  Trophy, Star, Lock, CheckCircle2, Flame, Zap, 
  Award, Target, BookOpen, Medal, Crown, Sparkles 
} from "lucide-react";

import badgeBronze from "@/assets/badge-bronze.png";
import badgeSilver from "@/assets/badge-silver.png";
import badgeGold from "@/assets/badge-gold.png";

interface Achievement {
  id: string;
  code: string;
  name: string;
  description: string;
  tier: 'bronze' | 'silver' | 'gold' | 'master';
  image_key: string | null;
  share_text_template: string | null;
}

interface UserAchievement {
  id: string;
  achievement_id: string;
  earned_at: string;
}

const tierConfig = {
  bronze: {
    label: "Bronze",
    bgColor: "bg-amber-600/10",
    borderColor: "border-amber-600/30",
    textColor: "text-amber-700",
    badgeImage: badgeBronze,
    glowColor: "shadow-amber-500/20",
  },
  silver: {
    label: "Prata",
    bgColor: "bg-slate-400/10",
    borderColor: "border-slate-400/30",
    textColor: "text-slate-500",
    badgeImage: badgeSilver,
    glowColor: "shadow-slate-400/20",
  },
  gold: {
    label: "Ouro",
    bgColor: "bg-yellow-500/10",
    borderColor: "border-yellow-500/30",
    textColor: "text-yellow-600",
    badgeImage: badgeGold,
    glowColor: "shadow-yellow-500/20",
  },
  master: {
    label: "Master",
    bgColor: "bg-purple-500/10",
    borderColor: "border-purple-500/30",
    textColor: "text-purple-600",
    badgeImage: badgeGold,
    glowColor: "shadow-purple-500/30",
  },
};

const getUnlockHint = (code: string): string => {
  const hints: Record<string, string> = {
    first_lesson: "Complete sua primeira aula",
    track_a_complete: "Conclua a Trilha A - Fundamentos",
    track_b_complete: "Conclua a Trilha B - Leitura Corporal",
    track_c_complete: "Conclua a Trilha C - Comandos Essenciais",
    track_d_complete: "Conclua a Trilha D - Guia e Caminhada",
    track_e_complete: "Conclua a Trilha E - Filhotes",
    track_f_complete: "Conclua a Trilha F - Problemas Comuns",
    track_g_complete: "Conclua a Trilha G - Formação do Condutor",
    streak_7: "Mantenha uma sequência de 7 dias",
    streak_30: "Mantenha uma sequência de 30 dias",
    streak_100: "Mantenha uma sequência de 100 dias",
    xp_1000: "Acumule 1.000 XP",
    xp_5000: "Acumule 5.000 XP",
    xp_10000: "Acumule 10.000 XP",
    cert_essencial: "Obtenha a certificação Essencial",
    cert_premium: "Obtenha a certificação Premium",
    cert_master: "Obtenha a certificação Master",
  };
  return hints[code] || "Continue sua jornada de aprendizado";
};

const getAchievementIcon = (code: string) => {
  if (code.startsWith('track_')) return BookOpen;
  if (code.startsWith('streak_')) return Flame;
  if (code.startsWith('xp_')) return Zap;
  if (code.startsWith('cert_')) return Award;
  if (code === 'first_lesson') return Target;
  return Trophy;
};

const Achievements = () => {
  const { user } = useAuth();
  const { totalXp, streakDays } = useProgress();
  
  const [allAchievements, setAllAchievements] = useState<Achievement[]>([]);
  const [userAchievements, setUserAchievements] = useState<UserAchievement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTier, setSelectedTier] = useState<string | null>(null);

  useEffect(() => {
    fetchAchievements();
  }, [user]);

  const fetchAchievements = async () => {
    setIsLoading(true);
    
    // Fetch all achievements from catalog
    const { data: catalogData } = await supabase
      .from('achievements_catalog')
      .select('*')
      .order('tier', { ascending: true })
      .order('name', { ascending: true });
    
    if (catalogData) {
      setAllAchievements(catalogData as Achievement[]);
    }

    // Fetch user's earned achievements
    if (user) {
      const { data: userAchData } = await supabase
        .from('user_achievements')
        .select('*')
        .eq('user_id', user.id);
      
      if (userAchData) {
        setUserAchievements(userAchData);
      }
    }
    
    setIsLoading(false);
  };

  const earnedAchievementIds = new Set(userAchievements.map(ua => ua.achievement_id));
  
  const filteredAchievements = selectedTier 
    ? allAchievements.filter(a => a.tier === selectedTier)
    : allAchievements;

  const groupedByTier = {
    bronze: filteredAchievements.filter(a => a.tier === 'bronze'),
    silver: filteredAchievements.filter(a => a.tier === 'silver'),
    gold: filteredAchievements.filter(a => a.tier === 'gold'),
    master: filteredAchievements.filter(a => a.tier === 'master'),
  };

  const stats = {
    total: allAchievements.length,
    earned: userAchievements.length,
    bronze: allAchievements.filter(a => a.tier === 'bronze' && earnedAchievementIds.has(a.id)).length,
    bronzeTotal: allAchievements.filter(a => a.tier === 'bronze').length,
    silver: allAchievements.filter(a => a.tier === 'silver' && earnedAchievementIds.has(a.id)).length,
    silverTotal: allAchievements.filter(a => a.tier === 'silver').length,
    gold: allAchievements.filter(a => a.tier === 'gold' && earnedAchievementIds.has(a.id)).length,
    goldTotal: allAchievements.filter(a => a.tier === 'gold').length,
    master: allAchievements.filter(a => a.tier === 'master' && earnedAchievementIds.has(a.id)).length,
    masterTotal: allAchievements.filter(a => a.tier === 'master').length,
  };

  const renderAchievementCard = (achievement: Achievement, index: number) => {
    const isEarned = earnedAchievementIds.has(achievement.id);
    const config = tierConfig[achievement.tier];
    const Icon = getAchievementIcon(achievement.code);
    const earnedData = userAchievements.find(ua => ua.achievement_id === achievement.id);

    return (
      <motion.div
        key={achievement.id}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05 }}
        className={`relative p-4 rounded-2xl border-2 transition-all duration-300 ${
          isEarned 
            ? `${config.bgColor} ${config.borderColor} shadow-lg ${config.glowColor}` 
            : 'bg-muted/30 border-border/50 opacity-60'
        }`}
      >
        {/* Tier badge */}
        <div className={`absolute -top-2 -right-2 px-2 py-0.5 rounded-full text-xs font-medium ${config.bgColor} ${config.textColor} border ${config.borderColor}`}>
          {config.label}
        </div>

        <div className="flex items-start gap-4">
          {/* Badge Icon */}
          <div className={`relative w-16 h-16 rounded-xl flex items-center justify-center ${
            isEarned ? config.bgColor : 'bg-muted/50'
          }`}>
            {isEarned ? (
              <>
                <img 
                  src={config.badgeImage} 
                  alt={achievement.tier}
                  className="w-12 h-12 object-contain"
                />
                <CheckCircle2 className="absolute -bottom-1 -right-1 w-5 h-5 text-success bg-background rounded-full" />
              </>
            ) : (
              <Lock className="w-8 h-8 text-muted-foreground/50" />
            )}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <h3 className={`font-bold ${isEarned ? 'text-foreground' : 'text-muted-foreground'}`}>
              {achievement.name}
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              {achievement.description}
            </p>
            
            {isEarned && earnedData ? (
              <p className="text-xs text-success mt-2 flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                Conquistado em {new Date(earnedData.earned_at).toLocaleDateString('pt-BR')}
              </p>
            ) : (
              <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                <Target className="w-3 h-3" />
                {getUnlockHint(achievement.code)}
              </p>
            )}
          </div>
        </div>
      </motion.div>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <AppHeader />
        <main className="vetforce-container py-8">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      
      <main className="vetforce-container py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4">
            <Trophy className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Conquistas</h1>
          <p className="text-muted-foreground">
            {stats.earned} de {stats.total} conquistas desbloqueadas
          </p>
        </motion.div>

        {/* Stats Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
        >
          {[
            { tier: 'bronze' as const, earned: stats.bronze, total: stats.bronzeTotal },
            { tier: 'silver' as const, earned: stats.silver, total: stats.silverTotal },
            { tier: 'gold' as const, earned: stats.gold, total: stats.goldTotal },
            { tier: 'master' as const, earned: stats.master, total: stats.masterTotal },
          ].map(({ tier, earned, total }) => {
            const config = tierConfig[tier];
            return (
              <button
                key={tier}
                onClick={() => setSelectedTier(selectedTier === tier ? null : tier)}
                className={`p-4 rounded-xl border-2 transition-all ${
                  selectedTier === tier 
                    ? `${config.bgColor} ${config.borderColor}` 
                    : 'bg-card border-border hover:border-primary/30'
                }`}
              >
                <img src={config.badgeImage} alt={tier} className="w-10 h-10 mx-auto mb-2" />
                <p className={`text-lg font-bold ${config.textColor}`}>
                  {earned}/{total}
                </p>
                <p className="text-xs text-muted-foreground">{config.label}</p>
              </button>
            );
          })}
        </motion.div>

        {/* Current Progress Hints */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="vetforce-card mb-8"
        >
          <h2 className="text-lg font-bold flex items-center gap-2 mb-4">
            <Target className="w-5 h-5 text-primary" />
            Seu Progresso Atual
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="p-3 rounded-xl bg-accent/10 text-center">
              <Zap className="w-6 h-6 text-accent mx-auto mb-1" />
              <p className="text-xl font-bold text-foreground">{totalXp.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">XP Total</p>
            </div>
            <div className="p-3 rounded-xl bg-orange-500/10 text-center">
              <Flame className="w-6 h-6 text-orange-500 mx-auto mb-1" />
              <p className="text-xl font-bold text-foreground">{streakDays}</p>
              <p className="text-xs text-muted-foreground">Dias de Sequência</p>
            </div>
            <div className="p-3 rounded-xl bg-success/10 text-center col-span-2 md:col-span-1">
              <Medal className="w-6 h-6 text-success mx-auto mb-1" />
              <p className="text-xl font-bold text-foreground">{stats.earned}</p>
              <p className="text-xs text-muted-foreground">Conquistas</p>
            </div>
          </div>
        </motion.div>

        {/* Achievements Grid by Tier */}
        {selectedTier ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className={`text-xl font-bold flex items-center gap-2 ${tierConfig[selectedTier as keyof typeof tierConfig].textColor}`}>
                <Crown className="w-5 h-5" />
                Conquistas {tierConfig[selectedTier as keyof typeof tierConfig].label}
              </h2>
              <AnimatedButton variant="outline" size="sm" onClick={() => setSelectedTier(null)}>
                Ver Todas
              </AnimatedButton>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              {filteredAchievements.map((ach, i) => renderAchievementCard(ach, i))}
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {(['bronze', 'silver', 'gold', 'master'] as const).map((tier) => {
              const achievements = groupedByTier[tier];
              if (achievements.length === 0) return null;
              
              const config = tierConfig[tier];
              return (
                <div key={tier}>
                  <h2 className={`text-xl font-bold flex items-center gap-2 mb-4 ${config.textColor}`}>
                    <img src={config.badgeImage} alt={tier} className="w-6 h-6" />
                    Conquistas {config.label}
                    <span className="text-sm font-normal text-muted-foreground">
                      ({achievements.filter(a => earnedAchievementIds.has(a.id)).length}/{achievements.length})
                    </span>
                  </h2>
                  <div className="grid md:grid-cols-2 gap-4">
                    {achievements.map((ach, i) => renderAchievementCard(ach, i))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-12 text-center"
        >
          <p className="text-muted-foreground mb-4">
            Continue treinando para desbloquear mais conquistas!
          </p>
          <Link to="/tracks">
            <AnimatedButton>
              <BookOpen className="w-4 h-4 mr-2" />
              Ir para Trilhas
            </AnimatedButton>
          </Link>
        </motion.div>
      </main>
    </div>
  );
};

export default Achievements;
