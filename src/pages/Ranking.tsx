import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { AppHeader } from '@/components/layout/AppHeader';
import { getAvatarImage } from '@/constants/avatars';
import { 
  Trophy, Crown, Medal, Flame, Zap, 
  Share2, Users
} from 'lucide-react';
import { motion } from 'framer-motion';
import { AvatarTip } from '@/components/AvatarTip';
import { ShareAchievementDialog } from '@/components/ShareAchievementDialog';

interface RankingUser {
  user_id: string;
  display_name: string;
  avatar_key: string | null;
  total_xp: number;
  weekly_xp: number;
  streak_days: number;
  level: number;
}

const Ranking = () => {
  const { user, profile } = useAuth();
  const [users, setUsers] = useState<RankingUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'weekly' | 'total'>('weekly');
  const [userRank, setUserRank] = useState<number | null>(null);
  const [showShareDialog, setShowShareDialog] = useState(false);

  useEffect(() => {
    fetchRanking();
  }, [activeTab]);

  const fetchRanking = async () => {
    setLoading(true);
    const orderBy = activeTab === 'weekly' ? 'weekly_xp' : 'total_xp';
    
    const { data, error } = await supabase
      .from('profiles')
      .select('user_id, display_name, avatar_key, total_xp, weekly_xp, streak_days, level')
      .order(orderBy, { ascending: false })
      .limit(100);

    if (!error && data) {
      setUsers(data);
      
      // Find user rank
      if (user) {
        const rank = data.findIndex(u => u.user_id === user.id);
        setUserRank(rank >= 0 ? rank + 1 : null);
      }
    }
    setLoading(false);
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="w-6 h-6 text-yellow-500" />;
      case 2:
        return <Medal className="w-6 h-6 text-gray-400" />;
      case 3:
        return <Medal className="w-6 h-6 text-amber-600" />;
      default:
        return <span className="w-6 h-6 flex items-center justify-center font-bold text-muted-foreground">{rank}</span>;
    }
  };

  const getRankBg = (rank: number) => {
    switch (rank) {
      case 1:
        return 'bg-gradient-to-r from-yellow-100 to-yellow-50 border-yellow-300';
      case 2:
        return 'bg-gradient-to-r from-gray-100 to-gray-50 border-gray-300';
      case 3:
        return 'bg-gradient-to-r from-amber-100 to-amber-50 border-amber-300';
      default:
        return 'bg-card border-border';
    }
  };

  const handleOpenShare = () => {
    setShowShareDialog(true);
  };

  return (
    <>
      <ShareAchievementDialog
        open={showShareDialog}
        onOpenChange={setShowShareDialog}
        type="ranking"
        rank={userRank || undefined}
      />
    <div className="min-h-screen bg-background">
      <AppHeader />

      <main className="vetforce-container py-6">
        {/* Avatar Tip */}
        <AvatarTip context="ranking" className="mb-6" />

        {/* Your Position */}
        {userRank && profile && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="vetforce-card mb-6 bg-gradient-to-r from-primary/10 to-accent/10 border-primary/30"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-primary">
                <img 
                  src={getAvatarImage(profile.avatar_key)} 
                  alt="Seu avatar" 
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1">
                <p className="font-bold text-foreground">{profile.display_name || 'Você'}</p>
                <p className="text-sm text-muted-foreground">Sua posição no ranking</p>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-primary">#{userRank}</p>
                <p className="text-sm text-muted-foreground flex items-center justify-end gap-1">
                  <Zap className="w-4 h-4" />
                  {activeTab === 'weekly' ? profile.weekly_xp : profile.total_xp} XP
                </p>
              </div>
            </div>

            {/* Share Button */}
            <Button 
              variant="outline" 
              className="w-full mt-4 gap-2"
              onClick={handleOpenShare}
            >
              <Share2 className="w-4 h-4" />
              Compartilhar Conquista
            </Button>
          </motion.div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <Button
            variant={activeTab === 'weekly' ? 'default' : 'outline'}
            className="flex-1"
            onClick={() => setActiveTab('weekly')}
          >
            Semanal
          </Button>
          <Button
            variant={activeTab === 'total' ? 'default' : 'outline'}
            className="flex-1"
            onClick={() => setActiveTab('total')}
          >
            Geral
          </Button>
        </div>

        {/* Ranking List */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="vetforce-card animate-pulse h-20" />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {users.map((rankUser, index) => {
              const rank = index + 1;
              const isCurrentUser = user?.id === rankUser.user_id;
              
              return (
                <motion.div
                  key={rankUser.user_id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`flex items-center gap-3 p-4 rounded-xl border ${getRankBg(rank)} ${
                    isCurrentUser ? 'ring-2 ring-primary ring-offset-2' : ''
                  }`}
                >
                  {/* Rank */}
                  <div className="w-8 flex items-center justify-center">
                    {getRankIcon(rank)}
                  </div>

                  {/* Avatar */}
                  <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-border">
                    <img 
                      src={getAvatarImage(rankUser.avatar_key)} 
                      alt={rankUser.display_name || 'Usuário'} 
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground truncate">
                      {rankUser.display_name || 'Treinador'}
                      {isCurrentUser && <span className="text-primary ml-1">(você)</span>}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Flame className="w-3 h-3 text-orange-500" />
                        {rankUser.streak_days}
                      </span>
                      <span>Nível {rankUser.level}</span>
                    </div>
                  </div>

                  {/* XP */}
                  <div className="text-right">
                    <p className="font-bold text-foreground">
                      {activeTab === 'weekly' ? rankUser.weekly_xp : rankUser.total_xp}
                    </p>
                    <p className="text-xs text-muted-foreground">XP</p>
                  </div>
                </motion.div>
              );
            })}

            {users.length === 0 && (
              <div className="text-center py-12">
                <Users className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">Nenhum usuário no ranking ainda.</p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
    </>
  );
};

export default Ranking;
