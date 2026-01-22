import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/lib/navigation';
import { 
  Flame, Zap, Menu, X, LogOut, User, 
  MessageCircle, Shield, Crown, ChevronDown 
} from 'lucide-react';
import { SoundToggle } from '@/components/ui/sound-toggle';
import { useSoundContext } from '@/hooks/useSound';
import { useState } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export const AppHeader = () => {
  const { user, profile, isAdmin, isOwner, signOut } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { soundEnabled, toggleSound, playSound } = useSoundContext();

  const handleSignOut = async () => {
    await signOut();
    navigate(ROUTES.HOME);
  };

  return (
    <header className="bg-card border-b border-border sticky top-0 z-50">
      <div className="vetforce-container">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to={user ? ROUTES.DASHBOARD : ROUTES.HOME} className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center">
              <Flame className="w-6 h-6 text-white" />
            </div>
            <span className="font-bold text-lg">VetForce</span>
            {isOwner && (
              <span className="px-2 py-0.5 rounded-full bg-gradient-gold text-xs font-bold text-amber-900">
                Owner
              </span>
            )}
          </Link>

          {user ? (
            <>
              {/* Desktop nav */}
              <div className="hidden md:flex items-center gap-6">
                <Link 
                  to={ROUTES.TRACKS} 
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  Trilhas
                </Link>
                <Link 
                  to={ROUTES.COACH_IA} 
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  Coach IA
                </Link>
                <Link 
                  to={ROUTES.ACHIEVEMENTS} 
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  Conquistas
                </Link>
                <Link 
                  to={ROUTES.RANKING} 
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  Ranking
                </Link>
                <Link 
                  to={ROUTES.SUPPORT} 
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  Suporte
                </Link>
                {isAdmin && (
                  <Link 
                    to={ROUTES.ADMIN} 
                    className="text-sm font-medium text-primary hover:text-primary/80 transition-colors flex items-center gap-1"
                  >
                    <Shield className="w-4 h-4" />
                    Admin
                  </Link>
                )}
              </div>

              {/* User info */}
              <div className="flex items-center gap-4">
                {/* Streak */}
                <div className="hidden sm:flex items-center gap-1 px-3 py-1 rounded-full bg-orange-100 text-orange-600">
                  <span className="text-lg">🔥</span>
                  <span className="font-bold text-sm">{profile?.streak_days ?? 0}</span>
                </div>
                {/* XP */}
                <div className="hidden sm:flex items-center gap-1 px-3 py-1 rounded-full bg-gradient-gold text-amber-900">
                  <Zap className="w-4 h-4" />
                  <span className="font-bold text-sm">{profile?.total_xp ?? 0}</span>
                </div>

                {/* Profile dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="flex items-center gap-2 p-2">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="font-bold text-primary text-sm">
                          N{profile?.level ?? 1}
                        </span>
                      </div>
                      <ChevronDown className="w-4 h-4 text-muted-foreground" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <div className="px-3 py-2">
                      <p className="font-medium">{profile?.display_name ?? 'Usuário'}</p>
                      <p className="text-xs text-muted-foreground">{profile?.email}</p>
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => navigate(ROUTES.PROFILE)}>
                      <User className="w-4 h-4 mr-2" />
                      Meu Perfil
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate(ROUTES.CERTIFICATES)}>
                      <Crown className="w-4 h-4 mr-2" />
                      Certificados
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate(ROUTES.SUPPORT)}>
                      <MessageCircle className="w-4 h-4 mr-2" />
                      Suporte
                    </DropdownMenuItem>
                    {isAdmin && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => navigate(ROUTES.ADMIN)}>
                          <Shield className="w-4 h-4 mr-2" />
                          Painel Admin
                        </DropdownMenuItem>
                      </>
                    )}
                    <DropdownMenuSeparator />
                    <div className="px-2 py-1">
                      <SoundToggle 
                        soundEnabled={soundEnabled} 
                        onToggle={toggleSound}
                        playSound={() => playSound('ui_click')}
                        showLabel 
                      />
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleSignOut} className="text-destructive">
                      <LogOut className="w-4 h-4 mr-2" />
                      Sair
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                {/* Mobile menu button */}
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="md:hidden p-2 rounded-lg hover:bg-muted transition-colors"
                >
                  {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <Link to={ROUTES.LOGIN}>
                <Button variant="ghost">Entrar</Button>
              </Link>
              <Link to={ROUTES.REGISTER}>
                <Button variant="hero">Começar Grátis</Button>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && user && (
          <div className="md:hidden py-4 border-t border-border space-y-2">
            <Link 
              to={ROUTES.TRACKS} 
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              Trilhas
            </Link>
            <Link 
              to={ROUTES.COACH} 
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              Coach IA
            </Link>
            <Link 
              to={ROUTES.ACHIEVEMENTS} 
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              Conquistas
            </Link>
            <Link 
              to={ROUTES.RANKING} 
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              Ranking
            </Link>
            <Link 
              to={ROUTES.SUPPORT} 
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              Suporte
            </Link>
            {isAdmin && (
              <Link 
                to={ROUTES.ADMIN} 
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-sm font-medium text-primary hover:text-primary/80"
              >
                Painel Admin
              </Link>
            )}
          </div>
        )}
      </div>
    </header>
  );
};
