import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AppHeader } from '@/components/layout/AppHeader';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { 
  ArrowLeft, UserCheck, Loader2, CheckCircle2, XCircle,
  Instagram, Phone, MapPin, Award
} from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface Application {
  id: string;
  name: string;
  city_state: string;
  experience: string | null;
  certifications: string | null;
  instagram: string | null;
  whatsapp: string | null;
  status: string;
  created_at: string;
  applicant_user_id: string;
}

const AdminAffiliates = () => {
  const navigate = useNavigate();
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from('affiliate_applications')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      toast({
        title: 'Erro',
        description: 'Não foi possível carregar as aplicações.',
        variant: 'destructive',
      });
    } else {
      setApplications(data || []);
    }
    setIsLoading(false);
  };

  const updateStatus = async (id: string, status: 'approved' | 'rejected') => {
    const { error } = await supabase
      .from('affiliate_applications')
      .update({ status })
      .eq('id', id);

    if (error) {
      toast({
        title: 'Erro',
        description: 'Não foi possível atualizar o status.',
        variant: 'destructive',
      });
    } else {
      if (status === 'approved') {
        // Add affiliate role to user
        const app = applications.find(a => a.id === id);
        if (app) {
          await supabase.from('user_roles').insert({
            user_id: app.applicant_user_id,
            role: 'affiliate',
          });
        }
      }
      toast({ title: status === 'approved' ? 'Afiliado aprovado!' : 'Aplicação rejeitada' });
      fetchApplications();
    }
  };

  const pendingApps = applications.filter(a => a.status === 'submitted');
  const processedApps = applications.filter(a => a.status !== 'submitted');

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

        <h1 className="text-3xl font-bold text-foreground mb-2 flex items-center gap-3">
          <UserCheck className="w-8 h-8 text-primary" />
          Afiliados
        </h1>
        <p className="text-muted-foreground mb-8">
          Gerencie as aplicações de afiliados.
        </p>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            {/* Pending */}
            <h2 className="text-xl font-bold mb-4">
              Pendentes ({pendingApps.length})
            </h2>
            {pendingApps.length === 0 ? (
              <div className="text-center py-8 vetforce-card mb-8">
                <CheckCircle2 className="w-10 h-10 mx-auto text-success mb-2" />
                <p className="text-sm text-muted-foreground">Nenhuma aplicação pendente.</p>
              </div>
            ) : (
              <div className="space-y-4 mb-8">
                {pendingApps.map((app, i) => (
                  <motion.div
                    key={app.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="vetforce-card"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div>
                        <h3 className="font-bold text-lg">{app.name}</h3>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {app.city_state}
                        </p>
                        <div className="flex items-center gap-4 mt-2 text-sm">
                          {app.instagram && (
                            <span className="flex items-center gap-1 text-muted-foreground">
                              <Instagram className="w-4 h-4" />
                              {app.instagram}
                            </span>
                          )}
                          {app.whatsapp && (
                            <span className="flex items-center gap-1 text-muted-foreground">
                              <Phone className="w-4 h-4" />
                              {app.whatsapp}
                            </span>
                          )}
                        </div>
                        {app.experience && (
                          <p className="mt-2 text-sm text-muted-foreground">
                            <strong>Experiência:</strong> {app.experience}
                          </p>
                        )}
                        {app.certifications && (
                          <p className="text-sm text-muted-foreground flex items-center gap-1">
                            <Award className="w-3 h-3" />
                            {app.certifications}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          onClick={() => updateStatus(app.id, 'rejected')}
                          className="text-destructive"
                        >
                          <XCircle className="w-4 h-4 mr-1" />
                          Rejeitar
                        </Button>
                        <Button
                          onClick={() => updateStatus(app.id, 'approved')}
                        >
                          <CheckCircle2 className="w-4 h-4 mr-1" />
                          Aprovar
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

            {/* Processed */}
            {processedApps.length > 0 && (
              <>
                <h2 className="text-xl font-bold mb-4">
                  Processadas ({processedApps.length})
                </h2>
                <div className="space-y-3">
                  {processedApps.map((app) => (
                    <div
                      key={app.id}
                      className="vetforce-card flex items-center justify-between"
                    >
                      <div>
                        <p className="font-medium">{app.name}</p>
                        <p className="text-sm text-muted-foreground">{app.city_state}</p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        app.status === 'approved'
                          ? 'bg-success/10 text-success'
                          : 'bg-destructive/10 text-destructive'
                      }`}>
                        {app.status === 'approved' ? 'Aprovado' : 'Rejeitado'}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default AdminAffiliates;
