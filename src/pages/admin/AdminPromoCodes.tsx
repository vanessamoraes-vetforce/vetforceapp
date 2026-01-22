import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AppHeader } from '@/components/layout/AppHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { 
  ArrowLeft, Plus, Ticket, Trash2, Copy, CheckCircle2, 
  XCircle, Loader2, Users
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

interface PromoCode {
  id: string;
  code: string;
  description: string | null;
  trial_days: number;
  max_uses: number | null;
  current_uses: number;
  is_active: boolean;
  expires_at: string | null;
  created_at: string;
}

const AdminPromoCodes = () => {
  const navigate = useNavigate();
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  
  const [newCode, setNewCode] = useState({
    code: '',
    description: '',
    trial_days: 7,
    max_uses: '',
  });

  useEffect(() => {
    fetchPromoCodes();
  }, []);

  const fetchPromoCodes = async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from('promo_codes')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      toast({
        title: 'Erro',
        description: 'Não foi possível carregar os cupons.',
        variant: 'destructive',
      });
    } else {
      setPromoCodes(data || []);
    }
    setIsLoading(false);
  };

  const handleCreateCode = async () => {
    if (!newCode.code.trim()) {
      toast({
        title: 'Código obrigatório',
        description: 'Digite um código para o cupom.',
        variant: 'destructive',
      });
      return;
    }

    setIsCreating(true);
    const { error } = await supabase.from('promo_codes').insert({
      code: newCode.code.toUpperCase().trim(),
      description: newCode.description || null,
      trial_days: newCode.trial_days,
      max_uses: newCode.max_uses ? parseInt(newCode.max_uses) : null,
    });

    if (error) {
      toast({
        title: 'Erro ao criar cupom',
        description: error.message,
        variant: 'destructive',
      });
    } else {
      toast({
        title: 'Cupom criado!',
        description: `O cupom ${newCode.code.toUpperCase()} foi criado com sucesso.`,
      });
      setNewCode({ code: '', description: '', trial_days: 7, max_uses: '' });
      setDialogOpen(false);
      fetchPromoCodes();
    }
    setIsCreating(false);
  };

  const toggleCodeStatus = async (id: string, isActive: boolean) => {
    const { error } = await supabase
      .from('promo_codes')
      .update({ is_active: !isActive })
      .eq('id', id);

    if (error) {
      toast({
        title: 'Erro',
        description: 'Não foi possível atualizar o status.',
        variant: 'destructive',
      });
    } else {
      fetchPromoCodes();
    }
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast({
      title: 'Copiado!',
      description: `Código ${code} copiado para a área de transferência.`,
    });
  };

  const deleteCode = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este cupom?')) return;

    const { error } = await supabase.from('promo_codes').delete().eq('id', id);

    if (error) {
      toast({
        title: 'Erro',
        description: 'Não foi possível excluir o cupom.',
        variant: 'destructive',
      });
    } else {
      toast({ title: 'Cupom excluído!' });
      fetchPromoCodes();
    }
  };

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
              <Ticket className="w-8 h-8 text-primary" />
              Cupons Promocionais
            </h1>
            <p className="text-muted-foreground">
              Gerencie cupons de desconto e trial gratuito.
            </p>
          </div>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="hero">
                <Plus className="w-4 h-4 mr-2" />
                Novo Cupom
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Criar Novo Cupom</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div>
                  <Label htmlFor="code">Código do Cupom</Label>
                  <Input
                    id="code"
                    value={newCode.code}
                    onChange={(e) => setNewCode({ ...newCode, code: e.target.value.toUpperCase() })}
                    placeholder="Ex: VETFORCE7"
                    className="uppercase"
                  />
                </div>
                <div>
                  <Label htmlFor="description">Descrição (opcional)</Label>
                  <Input
                    id="description"
                    value={newCode.description}
                    onChange={(e) => setNewCode({ ...newCode, description: e.target.value })}
                    placeholder="Descrição do cupom"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="trial_days">Dias de Trial</Label>
                    <Input
                      id="trial_days"
                      type="number"
                      value={newCode.trial_days}
                      onChange={(e) => setNewCode({ ...newCode, trial_days: parseInt(e.target.value) || 7 })}
                      min={1}
                      max={90}
                    />
                  </div>
                  <div>
                    <Label htmlFor="max_uses">Limite de Usos (vazio = ilimitado)</Label>
                    <Input
                      id="max_uses"
                      type="number"
                      value={newCode.max_uses}
                      onChange={(e) => setNewCode({ ...newCode, max_uses: e.target.value })}
                      placeholder="Ilimitado"
                      min={1}
                    />
                  </div>
                </div>
                <Button
                  onClick={handleCreateCode}
                  disabled={isCreating}
                  className="w-full"
                >
                  {isCreating ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : null}
                  Criar Cupom
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : promoCodes.length === 0 ? (
          <div className="text-center py-12 vetforce-card">
            <Ticket className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Nenhum cupom criado ainda.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {promoCodes.map((promo, i) => (
              <motion.div
                key={promo.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="vetforce-card flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    promo.is_active ? 'bg-success/10' : 'bg-muted'
                  }`}>
                    {promo.is_active ? (
                      <CheckCircle2 className="w-6 h-6 text-success" />
                    ) : (
                      <XCircle className="w-6 h-6 text-muted-foreground" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-lg">{promo.code}</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => copyCode(promo.code)}
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {promo.description || `${promo.trial_days} dias de trial`}
                    </p>
                    <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        {promo.current_uses}{promo.max_uses ? `/${promo.max_uses}` : ''} usos
                      </span>
                      <span>{promo.trial_days} dias</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">
                      {promo.is_active ? 'Ativo' : 'Inativo'}
                    </span>
                    <Switch
                      checked={promo.is_active}
                      onCheckedChange={() => toggleCodeStatus(promo.id, promo.is_active)}
                    />
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => deleteCode(promo.id)}
                    className="text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminPromoCodes;
