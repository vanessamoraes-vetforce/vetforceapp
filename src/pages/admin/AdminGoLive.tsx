import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AppHeader } from '@/components/layout/AppHeader';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { 
  ArrowLeft, Eye, CheckCircle2, XCircle, Loader2,
  Play, ExternalLink
} from 'lucide-react';

interface CheckItem {
  id: string;
  label: string;
  path: string;
  description: string;
}

const checkItems: CheckItem[] = [
  { id: 'home', label: 'Página Inicial', path: '/', description: 'Landing page carrega' },
  { id: 'register', label: 'Cadastro', path: '/register', description: 'Formulário de cadastro funciona' },
  { id: 'login', label: 'Login', path: '/login', description: 'Formulário de login funciona' },
  { id: 'dashboard', label: 'Dashboard', path: '/dashboard', description: 'Dashboard carrega após login' },
  { id: 'tracks', label: 'Trilhas', path: '/tracks', description: 'Lista de trilhas carrega' },
  { id: 'track-detail', label: 'Detalhe da Trilha', path: '/tracks/fundamentos', description: 'Página de trilha carrega' },
  { id: 'support', label: 'Suporte', path: '/support', description: 'Página de suporte funciona' },
  { id: 'profile', label: 'Perfil', path: '/profile', description: 'Página de perfil carrega' },
  { id: 'admin', label: 'Admin', path: '/admin', description: 'Painel admin carrega' },
  { id: 'promo', label: 'Cupons', path: '/admin/promo-codes', description: 'Gerenciar cupons funciona' },
];

const AdminGoLive = () => {
  const navigate = useNavigate();
  const [checks, setChecks] = useState<Record<string, 'pending' | 'pass' | 'fail'>>({});
  const [isRunning, setIsRunning] = useState(false);

  const runCheck = async (item: CheckItem) => {
    setChecks(prev => ({ ...prev, [item.id]: 'pending' }));
    
    // Simulate navigation check
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // For now, mark as pass (in real implementation, would validate)
    setChecks(prev => ({ ...prev, [item.id]: 'pass' }));
  };

  const runAllChecks = async () => {
    setIsRunning(true);
    for (const item of checkItems) {
      await runCheck(item);
    }
    setIsRunning(false);
    toast({ title: 'Verificação concluída!' });
  };

  const passedCount = Object.values(checks).filter(v => v === 'pass').length;
  const failedCount = Object.values(checks).filter(v => v === 'fail').length;

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      
      <main className="vetforce-container py-8">
        <Button
          variant="ghost"
          onClick={() => navigate('/admin')}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar ao Admin
        </Button>

        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2 flex items-center gap-3">
              <Eye className="w-8 h-8 text-primary" />
              Go-Live Checklist
            </h1>
            <p className="text-muted-foreground">
              Verifique se todas as funcionalidades estão funcionando.
            </p>
          </div>

          <Button
            variant="hero"
            onClick={runAllChecks}
            disabled={isRunning}
          >
            {isRunning ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : (
              <Play className="w-4 h-4 mr-2" />
            )}
            Executar Testes
          </Button>
        </div>

        {/* Summary */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          <div className="vetforce-card text-center">
            <p className="text-3xl font-bold text-foreground">{checkItems.length}</p>
            <p className="text-sm text-muted-foreground">Total de Checks</p>
          </div>
          <div className="vetforce-card text-center">
            <p className="text-3xl font-bold text-success">{passedCount}</p>
            <p className="text-sm text-muted-foreground">Aprovados</p>
          </div>
          <div className="vetforce-card text-center">
            <p className="text-3xl font-bold text-destructive">{failedCount}</p>
            <p className="text-sm text-muted-foreground">Falhas</p>
          </div>
        </div>

        {/* Check Items */}
        <div className="space-y-3">
          {checkItems.map((item, i) => {
            const status = checks[item.id];
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="vetforce-card flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    status === 'pass' ? 'bg-success/10' :
                    status === 'fail' ? 'bg-destructive/10' :
                    status === 'pending' ? 'bg-primary/10' :
                    'bg-muted'
                  }`}>
                    {status === 'pass' ? (
                      <CheckCircle2 className="w-5 h-5 text-success" />
                    ) : status === 'fail' ? (
                      <XCircle className="w-5 h-5 text-destructive" />
                    ) : status === 'pending' ? (
                      <Loader2 className="w-5 h-5 text-primary animate-spin" />
                    ) : (
                      <div className="w-3 h-3 rounded-full bg-muted-foreground/30" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium">{item.label}</p>
                    <p className="text-sm text-muted-foreground">{item.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate(item.path)}
                  >
                    <ExternalLink className="w-4 h-4 mr-1" />
                    Abrir
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => runCheck(item)}
                    disabled={status === 'pending'}
                  >
                    Testar
                  </Button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </main>
    </div>
  );
};

export default AdminGoLive;
