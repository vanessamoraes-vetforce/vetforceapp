import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AppHeader } from '@/components/layout/AppHeader';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/lib/navigation';
import { supabase } from '@/integrations/supabase/client';
import { 
  Users, MessageCircle, Award, BookOpen, TrendingUp,
  Mail, UserCheck, ChevronRight, Shield, Eye, Ticket,
  Settings, TestTube, Play
} from 'lucide-react';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { profile, isOwner } = useAuth();
  const [stats, setStats] = useState({
    totalUsers: 0,
    openMessages: 0,
    pendingAffiliates: 0,
    certificatesIssued: 0,
    activePromoCodes: 0,
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [users, messages, affiliates, certs, promos] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('contact_threads').select('id', { count: 'exact', head: true }).eq('status', 'open'),
        supabase.from('affiliate_applications').select('id', { count: 'exact', head: true }).eq('status', 'submitted'),
        supabase.from('user_certificates').select('id', { count: 'exact', head: true }),
        supabase.from('promo_codes').select('id', { count: 'exact', head: true }).eq('is_active', true),
      ]);

      setStats({
        totalUsers: users.count || 0,
        openMessages: messages.count || 0,
        pendingAffiliates: affiliates.count || 0,
        certificatesIssued: certs.count || 0,
        activePromoCodes: promos.count || 0,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const quickActions = [
    { icon: Mail, label: 'Ver Mensagens', href: '/admin/inbox', count: stats.openMessages, color: 'primary' },
    { icon: UserCheck, label: 'Afiliados Pendentes', href: '/admin/affiliates', count: stats.pendingAffiliates, color: 'accent' },
    { icon: Users, label: 'Gerenciar Usuários', href: '/admin/users', color: 'primary' },
    { icon: Ticket, label: 'Cupons', href: '/admin/promo-codes', count: stats.activePromoCodes, color: 'success' },
    { icon: Award, label: 'Certificados', href: '/admin/certificates', color: 'primary' },
    { icon: Eye, label: 'Go-Live Checklist', href: '/admin/go-live', color: 'success' },
  ];

  const testFlows = [
    { label: 'Testar Trilhas', path: '/tracks', icon: BookOpen },
    { label: 'Testar Coach IA', path: '/coach', icon: MessageCircle },
    { label: 'Testar Suporte', path: '/support', icon: Mail },
    { label: 'Testar Perfil', path: '/profile', icon: Users },
  ];

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      
      <main className="vetforce-container py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2 flex items-center gap-3">
              <Shield className="w-8 h-8 text-primary" />
              Painel Admin
            </h1>
            <p className="text-muted-foreground">
              Gerencie usuários, conteúdo e métricas da VetForce Academy.
            </p>
          </div>
          {isOwner && (
            <span className="px-3 py-1 rounded-full bg-gradient-gold text-amber-900 text-sm font-bold">
              Owner
            </span>
          )}
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-5 gap-4 mb-8">
          {[
            { icon: Users, label: 'Usuários', value: stats.totalUsers, color: 'primary' },
            { icon: MessageCircle, label: 'Mensagens', value: stats.openMessages, color: 'accent' },
            { icon: UserCheck, label: 'Afiliados', value: stats.pendingAffiliates, color: 'warning' },
            { icon: Award, label: 'Certificados', value: stats.certificatesIssued, color: 'success' },
            { icon: Ticket, label: 'Cupons Ativos', value: stats.activePromoCodes, color: 'primary' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="vetforce-card"
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center bg-${stat.color}/10`}>
                  <stat.icon className={`w-5 h-5 text-${stat.color}`} />
                </div>
                <div>
                  <p className="text-xl font-bold text-foreground">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Quick Actions */}
        <h2 className="text-xl font-bold mb-4">Ações Rápidas</h2>
        <div className="grid md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          {quickActions.map((action, i) => (
            <Link key={action.label} to={action.href}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.05 }}
                className="vetforce-card-hover flex flex-col items-center text-center p-4"
              >
                <action.icon className="w-6 h-6 text-primary mb-2" />
                <span className="text-sm font-medium">{action.label}</span>
                {action.count !== undefined && action.count > 0 && (
                  <span className="mt-1 px-2 py-0.5 rounded-full bg-destructive text-destructive-foreground text-xs font-bold">
                    {action.count}
                  </span>
                )}
              </motion.div>
            </Link>
          ))}
        </div>

        {/* Test Flows */}
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <TestTube className="w-5 h-5" />
          Testar Fluxos
        </h2>
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          {testFlows.map((flow, i) => (
            <motion.div
              key={flow.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + i * 0.05 }}
            >
              <Button
                variant="outline"
                className="w-full justify-start gap-2"
                onClick={() => navigate(flow.path)}
              >
                <flow.icon className="w-4 h-4" />
                {flow.label}
                <Play className="w-3 h-3 ml-auto" />
              </Button>
            </motion.div>
          ))}
        </div>

        {/* Owner Mode */}
        {isOwner && (
          <div className="vetforce-card bg-gradient-to-r from-primary/5 to-accent/5 border-primary/20">
            <h3 className="font-bold mb-2 flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              Modo Owner
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              Como Owner, você tem acesso total a todas as funcionalidades sem restrições de plano.
            </p>
            <p className="text-xs text-muted-foreground">
              Email registrado: {profile?.email}
            </p>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
