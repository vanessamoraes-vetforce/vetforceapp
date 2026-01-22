import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AppHeader } from '@/components/layout/AppHeader';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { 
  ArrowLeft, Mail, Loader2, Send, User, CheckCircle2,
  Clock, MessageCircle
} from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface Thread {
  id: string;
  subject: string;
  status: string;
  created_at: string;
  user_id: string;
  user_email?: string;
}

interface Message {
  id: string;
  message: string;
  sender_role: string;
  created_at: string;
}

const AdminInbox = () => {
  const navigate = useNavigate();
  const [threads, setThreads] = useState<Thread[]>([]);
  const [selectedThread, setSelectedThread] = useState<Thread | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [reply, setReply] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    fetchThreads();
  }, []);

  const fetchThreads = async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from('contact_threads')
      .select('*')
      .order('updated_at', { ascending: false });

    if (error) {
      toast({
        title: 'Erro',
        description: 'Não foi possível carregar as mensagens.',
        variant: 'destructive',
      });
    } else {
      // Fetch user emails for each thread
      const threadsWithEmails = await Promise.all(
        (data || []).map(async (thread) => {
          const { data: profile } = await supabase
            .from('profiles')
            .select('email')
            .eq('user_id', thread.user_id)
            .single();
          return { ...thread, user_email: profile?.email };
        })
      );
      setThreads(threadsWithEmails);
    }
    setIsLoading(false);
  };

  const fetchMessages = async (threadId: string) => {
    const { data, error } = await supabase
      .from('contact_messages')
      .select('*')
      .eq('thread_id', threadId)
      .order('created_at', { ascending: true });

    if (!error && data) {
      setMessages(data);
    }
  };

  const selectThread = (thread: Thread) => {
    setSelectedThread(thread);
    fetchMessages(thread.id);
  };

  const sendReply = async () => {
    if (!reply.trim() || !selectedThread) return;

    setIsSending(true);
    const { error } = await supabase.from('contact_messages').insert({
      thread_id: selectedThread.id,
      message: reply,
      sender_role: 'admin',
      read_by_admin: true,
      read_by_user: false,
    });

    if (error) {
      toast({
        title: 'Erro',
        description: 'Não foi possível enviar a resposta.',
        variant: 'destructive',
      });
    } else {
      setReply('');
      fetchMessages(selectedThread.id);
      toast({ title: 'Resposta enviada!' });
    }
    setIsSending(false);
  };

  const closeThread = async (threadId: string) => {
    const { error } = await supabase
      .from('contact_threads')
      .update({ status: 'closed' })
      .eq('id', threadId);

    if (!error) {
      toast({ title: 'Conversa fechada!' });
      fetchThreads();
      setSelectedThread(null);
      setMessages([]);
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

        <h1 className="text-3xl font-bold text-foreground mb-2 flex items-center gap-3">
          <Mail className="w-8 h-8 text-primary" />
          Mensagens de Suporte
        </h1>
        <p className="text-muted-foreground mb-8">
          Responda às dúvidas dos usuários.
        </p>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Thread List */}
          <div className="space-y-3">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
              </div>
            ) : threads.length === 0 ? (
              <div className="text-center py-8 vetforce-card">
                <Mail className="w-10 h-10 mx-auto text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">Nenhuma mensagem.</p>
              </div>
            ) : (
              threads.map((thread, i) => (
                <motion.button
                  key={thread.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => selectThread(thread)}
                  className={`w-full text-left p-4 rounded-xl border transition-all ${
                    selectedThread?.id === thread.id
                      ? 'border-primary bg-primary/5'
                      : 'border-border bg-card hover:border-primary/50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-sm truncate">{thread.subject}</span>
                    <span className={`px-2 py-0.5 rounded-full text-xs ${
                      thread.status === 'open'
                        ? 'bg-success/10 text-success'
                        : 'bg-muted text-muted-foreground'
                    }`}>
                      {thread.status === 'open' ? 'Aberto' : 'Fechado'}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">{thread.user_email}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {format(new Date(thread.created_at), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                  </p>
                </motion.button>
              ))
            )}
          </div>

          {/* Messages */}
          <div className="md:col-span-2">
            {selectedThread ? (
              <div className="vetforce-card h-[600px] flex flex-col">
                <div className="flex items-center justify-between pb-4 border-b border-border">
                  <div>
                    <h3 className="font-bold">{selectedThread.subject}</h3>
                    <p className="text-sm text-muted-foreground">{selectedThread.user_email}</p>
                  </div>
                  {selectedThread.status === 'open' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => closeThread(selectedThread.id)}
                    >
                      <CheckCircle2 className="w-4 h-4 mr-1" />
                      Fechar
                    </Button>
                  )}
                </div>

                <div className="flex-1 overflow-y-auto py-4 space-y-4">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.sender_role === 'admin' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[80%] p-3 rounded-xl ${
                        msg.sender_role === 'admin'
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted'
                      }`}>
                        <p className="text-sm">{msg.message}</p>
                        <p className={`text-xs mt-1 ${
                          msg.sender_role === 'admin' ? 'text-primary-foreground/70' : 'text-muted-foreground'
                        }`}>
                          {format(new Date(msg.created_at), "HH:mm", { locale: ptBR })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {selectedThread.status === 'open' && (
                  <div className="pt-4 border-t border-border">
                    <div className="flex gap-2">
                      <Textarea
                        placeholder="Digite sua resposta..."
                        value={reply}
                        onChange={(e) => setReply(e.target.value)}
                        rows={2}
                      />
                      <Button onClick={sendReply} disabled={isSending || !reply.trim()}>
                        {isSending ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Send className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="vetforce-card h-[600px] flex items-center justify-center">
                <div className="text-center">
                  <MessageCircle className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">Selecione uma conversa</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminInbox;
