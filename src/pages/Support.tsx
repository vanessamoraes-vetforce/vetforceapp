import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { AppHeader } from '@/components/layout/AppHeader';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  MessageCircle, Send, Clock, CheckCircle2, 
  AlertCircle, ChevronRight, Loader2 
} from 'lucide-react';

const SUBJECTS = [
  { value: 'duvida', label: 'Dúvida sobre o conteúdo' },
  { value: 'plano', label: 'Dúvida sobre planos' },
  { value: 'bug', label: 'Reportar um bug' },
  { value: 'sugestao', label: 'Sugestão de melhoria' },
  { value: 'afiliado', label: 'Quero ser afiliado' },
  { value: 'outro', label: 'Outro assunto' },
];

interface Thread {
  id: string;
  subject: string;
  status: string;
  created_at: string;
  updated_at: string;
}

interface Message {
  id: string;
  sender_role: string;
  message: string;
  read_by_user: boolean;
  created_at: string;
}

const Support = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [threads, setThreads] = useState<Thread[]>([]);
  const [selectedThread, setSelectedThread] = useState<Thread | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [newSubject, setNewSubject] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [showNewThread, setShowNewThread] = useState(false);

  useEffect(() => {
    if (user) {
      fetchThreads();
    }
  }, [user]);

  useEffect(() => {
    if (selectedThread) {
      fetchMessages(selectedThread.id);
      markAsRead(selectedThread.id);
    }
  }, [selectedThread]);

  const fetchThreads = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('contact_threads')
        .select('*')
        .order('updated_at', { ascending: false });

      if (error) throw error;
      setThreads(data || []);
    } catch (error) {
      console.error('Error fetching threads:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchMessages = async (threadId: string) => {
    try {
      const { data, error } = await supabase
        .from('contact_messages')
        .select('*')
        .eq('thread_id', threadId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      setMessages(data || []);
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const markAsRead = async (threadId: string) => {
    try {
      await supabase
        .from('contact_messages')
        .update({ read_by_user: true })
        .eq('thread_id', threadId)
        .eq('sender_role', 'admin');
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  const handleCreateThread = async () => {
    if (!newSubject || !newMessage.trim()) {
      toast({
        title: 'Preencha os campos',
        description: 'Selecione um assunto e escreva sua mensagem.',
        variant: 'destructive',
      });
      return;
    }

    setIsSending(true);
    try {
      // Create thread
      const { data: thread, error: threadError } = await supabase
        .from('contact_threads')
        .insert({
          user_id: user!.id,
          subject: newSubject,
          status: 'open',
        })
        .select()
        .single();

      if (threadError) throw threadError;

      // Create first message
      const { error: messageError } = await supabase
        .from('contact_messages')
        .insert({
          thread_id: thread.id,
          sender_role: 'user',
          sender_user_id: user!.id,
          message: newMessage.trim(),
        });

      if (messageError) throw messageError;

      toast({
        title: 'Mensagem enviada!',
        description: 'Você receberá uma resposta em breve.',
      });

      setNewMessage('');
      setNewSubject('');
      setShowNewThread(false);
      fetchThreads();
      setSelectedThread(thread);
    } catch (error) {
      console.error('Error creating thread:', error);
      toast({
        title: 'Erro ao enviar',
        description: 'Tente novamente em alguns instantes.',
        variant: 'destructive',
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleSendReply = async () => {
    if (!newMessage.trim() || !selectedThread) return;

    setIsSending(true);
    try {
      const { error } = await supabase
        .from('contact_messages')
        .insert({
          thread_id: selectedThread.id,
          sender_role: 'user',
          sender_user_id: user!.id,
          message: newMessage.trim(),
        });

      if (error) throw error;

      // Update thread timestamp
      await supabase
        .from('contact_threads')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', selectedThread.id);

      setNewMessage('');
      fetchMessages(selectedThread.id);
      fetchThreads();
    } catch (error) {
      console.error('Error sending reply:', error);
      toast({
        title: 'Erro ao enviar',
        description: 'Tente novamente.',
        variant: 'destructive',
      });
    } finally {
      setIsSending(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'open':
        return <span className="px-2 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium flex items-center gap-1"><Clock className="w-3 h-3" /> Aberto</span>;
      case 'pending':
        return <span className="px-2 py-1 rounded-full bg-accent/10 text-accent text-xs font-medium flex items-center gap-1"><AlertCircle className="w-3 h-3" /> Pendente</span>;
      case 'closed':
        return <span className="px-2 py-1 rounded-full bg-success/10 text-success text-xs font-medium flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Resolvido</span>;
      default:
        return null;
    }
  };

  const getSubjectLabel = (value: string) => {
    return SUBJECTS.find(s => s.value === value)?.label || value;
  };

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      
      <main className="vetforce-container py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Fale com a VetForce</h1>
          <p className="text-muted-foreground">
            Dúvidas, sugestões ou problemas? Estamos aqui para ajudar.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Threads list */}
          <div className="lg:col-span-1 space-y-4">
            <Button 
              className="w-full" 
              onClick={() => { setShowNewThread(true); setSelectedThread(null); }}
            >
              <MessageCircle className="w-4 h-4 mr-2" />
              Nova Mensagem
            </Button>

            {isLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
              </div>
            ) : threads.length > 0 ? (
              <div className="space-y-2">
                {threads.map(thread => (
                  <button
                    key={thread.id}
                    onClick={() => { setSelectedThread(thread); setShowNewThread(false); }}
                    className={`w-full text-left p-4 rounded-xl transition-colors ${
                      selectedThread?.id === thread.id 
                        ? 'bg-primary/10 border-2 border-primary' 
                        : 'bg-card border border-border hover:bg-secondary'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-sm">{getSubjectLabel(thread.subject)}</span>
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <div className="flex items-center justify-between">
                      {getStatusBadge(thread.status)}
                      <span className="text-xs text-muted-foreground">
                        {new Date(thread.updated_at).toLocaleDateString('pt-BR')}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <MessageCircle className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>Nenhuma conversa ainda</p>
              </div>
            )}
          </div>

          {/* Message area */}
          <div className="lg:col-span-2">
            {showNewThread ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="vetforce-card"
              >
                <h2 className="text-xl font-bold mb-4">Nova Mensagem</h2>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Assunto</label>
                    <Select value={newSubject} onValueChange={setNewSubject}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o assunto" />
                      </SelectTrigger>
                      <SelectContent>
                        {SUBJECTS.map(subject => (
                          <SelectItem key={subject.value} value={subject.value}>
                            {subject.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Mensagem</label>
                    <Textarea
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Escreva sua mensagem..."
                      rows={6}
                    />
                  </div>

                  <div className="flex justify-end gap-3">
                    <Button variant="outline" onClick={() => setShowNewThread(false)}>
                      Cancelar
                    </Button>
                    <Button onClick={handleCreateThread} disabled={isSending}>
                      {isSending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Send className="w-4 h-4 mr-2" />}
                      Enviar
                    </Button>
                  </div>
                </div>
              </motion.div>
            ) : selectedThread ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="vetforce-card flex flex-col h-[600px]"
              >
                {/* Thread header */}
                <div className="flex items-center justify-between pb-4 border-b border-border">
                  <div>
                    <h2 className="font-bold">{getSubjectLabel(selectedThread.subject)}</h2>
                    <p className="text-xs text-muted-foreground">
                      Criado em {new Date(selectedThread.created_at).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                  {getStatusBadge(selectedThread.status)}
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto py-4 space-y-4">
                  {messages.map(msg => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.sender_role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[80%] p-4 rounded-xl ${
                        msg.sender_role === 'user' 
                          ? 'bg-primary text-primary-foreground' 
                          : 'bg-secondary'
                      }`}>
                        <p className="text-sm">{msg.message}</p>
                        <p className={`text-xs mt-1 ${
                          msg.sender_role === 'user' ? 'text-primary-foreground/70' : 'text-muted-foreground'
                        }`}>
                          {new Date(msg.created_at).toLocaleString('pt-BR')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Reply input */}
                {selectedThread.status !== 'closed' && (
                  <div className="pt-4 border-t border-border">
                    <div className="flex gap-2">
                      <Textarea
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Escreva sua resposta..."
                        rows={2}
                        className="flex-1"
                      />
                      <Button onClick={handleSendReply} disabled={isSending || !newMessage.trim()}>
                        {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                      </Button>
                    </div>
                  </div>
                )}
              </motion.div>
            ) : (
              <div className="vetforce-card flex items-center justify-center h-[400px] text-muted-foreground">
                <div className="text-center">
                  <MessageCircle className="w-16 h-16 mx-auto mb-4 opacity-30" />
                  <p>Selecione uma conversa ou inicie uma nova</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Support;
