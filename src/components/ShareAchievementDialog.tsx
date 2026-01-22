import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/hooks/use-toast';
import {
  Instagram,
  MessageCircle,
  Download,
  Loader2,
  Share2,
  Copy,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';

export type ShareType = 'ranking' | 'certificate' | 'achievement' | 'streak';

interface ShareAchievementDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type: ShareType;
  rank?: number;
  achievementName?: string;
  certificateType?: string;
}

export const ShareAchievementDialog = ({
  open,
  onOpenChange,
  type,
  rank,
  achievementName,
  certificateType,
}: ShareAchievementDialogProps) => {
  const { profile } = useAuth();
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [selectedFormat, setSelectedFormat] = useState<'square' | 'story'>('story');
  const [copied, setCopied] = useState(false);

  const generateImage = async () => {
    if (!profile) {
      toast({
        title: 'Erro',
        description: 'Você precisa estar logado para gerar imagens.',
        variant: 'destructive',
      });
      return;
    }

    setIsGenerating(true);
    setGeneratedImageUrl(null);

    try {
      const { data, error } = await supabase.functions.invoke('generate-share-image', {
        body: {
          type,
          displayName: profile.display_name || 'Treinador VetForce',
          level: profile.level,
          totalXp: profile.total_xp,
          weeklyXp: profile.weekly_xp,
          streakDays: profile.streak_days,
          rank,
          achievementName,
          certificateType,
          format: selectedFormat,
        },
      });

      if (error) throw error;

      if (data?.imageUrl) {
        setGeneratedImageUrl(data.imageUrl);
        toast({
          title: '✨ Imagem gerada!',
          description: 'Sua imagem de compartilhamento está pronta.',
        });
      } else {
        throw new Error('Nenhuma imagem foi gerada');
      }
    } catch (error) {
      console.error('Error generating image:', error);
      toast({
        title: 'Erro ao gerar imagem',
        description: 'Tente novamente em alguns instantes.',
        variant: 'destructive',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = async () => {
    if (!generatedImageUrl) return;

    try {
      const response = await fetch(generatedImageUrl);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `vetforce-${type}-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast({
        title: 'Download completo! 📥',
        description: 'Imagem salva com sucesso.',
      });
    } catch (error) {
      toast({
        title: 'Erro no download',
        description: 'Tente clicar com botão direito e salvar a imagem.',
        variant: 'destructive',
      });
    }
  };

  const handleCopyLink = async () => {
    if (!generatedImageUrl) return;

    try {
      await navigator.clipboard.writeText(generatedImageUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({
        title: 'Link copiado! 🔗',
        description: 'Cole onde quiser compartilhar.',
      });
    } catch (error) {
      toast({
        title: 'Erro ao copiar',
        description: 'Tente novamente.',
        variant: 'destructive',
      });
    }
  };

  const handleShareWhatsApp = () => {
    if (!generatedImageUrl) return;

    const text = encodeURIComponent(
      `🐾 Conquista na VetForce Academy!\n\nTreinando meu cão com ciência, respeito e evolução real.\n\n📸 Veja minha conquista: ${generatedImageUrl}\n\n🌟 vetforce.academy`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  const handleShareInstagram = () => {
    if (!generatedImageUrl) return;

    // Download image first, then show instruction
    handleDownload();
    toast({
      title: 'Imagem baixada! 📸',
      description: 'Agora abra o Instagram e poste a imagem nos Stories ou Feed.',
    });
  };

  const getTypeTitle = () => {
    switch (type) {
      case 'ranking':
        return 'Posição no Ranking';
      case 'certificate':
        return 'Certificado';
      case 'achievement':
        return 'Conquista';
      case 'streak':
        return 'Sequência de Treino';
      default:
        return 'Conquista';
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="w-5 h-5 text-primary" />
            Compartilhar {getTypeTitle()}
          </DialogTitle>
          <DialogDescription>
            Gere uma imagem premium para compartilhar suas conquistas.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Format Selection */}
          <div>
            <label className="text-sm font-medium mb-2 block">Formato</label>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant={selectedFormat === 'story' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedFormat('story')}
                disabled={isGenerating}
              >
                📱 Story (9:16)
              </Button>
              <Button
                variant={selectedFormat === 'square' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedFormat('square')}
                disabled={isGenerating}
              >
                📷 Quadrado (1:1)
              </Button>
            </div>
          </div>

          {/* Generate Button */}
          {!generatedImageUrl && (
            <Button
              className="w-full gap-2"
              onClick={generateImage}
              disabled={isGenerating}
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Gerando imagem com IA...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Gerar Imagem Premium
                </>
              )}
            </Button>
          )}

          {/* Generated Image Preview */}
          {generatedImageUrl && (
            <div className="space-y-4">
              <div className="relative rounded-xl overflow-hidden border border-border bg-black/5">
                <img
                  src={generatedImageUrl}
                  alt="Imagem de compartilhamento"
                  className="w-full h-auto"
                />
              </div>

              {/* Share Actions */}
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  className="gap-2"
                  onClick={handleShareWhatsApp}
                >
                  <MessageCircle className="w-4 h-4 text-green-500" />
                  WhatsApp
                </Button>
                <Button
                  variant="outline"
                  className="gap-2"
                  onClick={handleShareInstagram}
                >
                  <Instagram className="w-4 h-4 text-pink-500" />
                  Instagram
                </Button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  className="gap-2"
                  onClick={handleDownload}
                >
                  <Download className="w-4 h-4" />
                  Baixar
                </Button>
                <Button
                  variant="outline"
                  className="gap-2"
                  onClick={handleCopyLink}
                >
                  {copied ? (
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                  {copied ? 'Copiado!' : 'Copiar Link'}
                </Button>
              </div>

              {/* Regenerate */}
              <Button
                variant="ghost"
                size="sm"
                className="w-full gap-2"
                onClick={() => {
                  setGeneratedImageUrl(null);
                }}
              >
                <Sparkles className="w-4 h-4" />
                Gerar Nova Imagem
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};