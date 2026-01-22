import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Award, Download, Share2, X } from "lucide-react";
import { AnimatedButton } from "./animated-button";
import { useSound } from "@/hooks/useSound";

interface ConfettiPiece {
  id: number;
  x: number;
  color: string;
  delay: number;
  rotation: number;
  size: number;
}

interface TrackCompletionCelebrationProps {
  show: boolean;
  trackName: string;
  trackId: string;
  certification?: string;
  userName?: string;
  onClose?: () => void;
}

const COLORS = [
  "hsl(75, 35%, 35%)",
  "hsl(42, 75%, 55%)",
  "hsl(142, 70%, 40%)",
  "hsl(45, 30%, 97%)",
  "hsl(30, 60%, 45%)",
];

export function TrackCompletionCelebration({
  show,
  trackName,
  trackId,
  certification,
  userName = "Treinador",
  onClose,
}: TrackCompletionCelebrationProps) {
  const [visible, setVisible] = useState(false);
  const [confetti, setConfetti] = useState<ConfettiPiece[]>([]);
  const { playSound } = useSound();

  const generateConfetti = useCallback(() => {
    const pieces: ConfettiPiece[] = [];
    for (let i = 0; i < 50; i++) {
      pieces.push({
        id: i,
        x: Math.random() * 100,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        delay: Math.random() * 0.5,
        rotation: Math.random() * 360,
        size: 8 + Math.random() * 10,
      });
    }
    return pieces;
  }, []);

  useEffect(() => {
    if (show) {
      setVisible(true);
      setConfetti(generateConfetti());
      playSound('level_up');
    }
  }, [show, generateConfetti, playSound]);

  const handleClose = () => {
    setVisible(false);
    onClose?.();
  };

  const handleShare = async () => {
    const shareText = `🎓 Acabei de concluir a trilha "${trackName}" no VetForce! ${certification ? `Agora tenho a certificação ${certification}!` : ''} 🐕`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'VetForce - Trilha Concluída!',
          text: shareText,
          url: window.location.origin,
        });
      } catch (error) {
        console.log('Share cancelled');
      }
    } else {
      navigator.clipboard.writeText(shareText);
    }
  };

  const certificateCode = `VF-${trackId.toUpperCase()}-${Date.now().toString(36).toUpperCase()}`;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Confetti */}
          {confetti.map((piece) => (
            <motion.div
              key={piece.id}
              className="absolute top-0 rounded-sm pointer-events-none"
              style={{
                left: `${piece.x}%`,
                width: piece.size,
                height: piece.size * 0.6,
                backgroundColor: piece.color,
              }}
              initial={{ y: -20, rotate: 0, opacity: 1 }}
              animate={{
                y: window.innerHeight + 50,
                rotate: piece.rotation + 720,
                opacity: [1, 1, 0],
              }}
              transition={{
                duration: 3,
                delay: piece.delay,
                ease: [0.25, 0.46, 0.45, 0.94],
              }}
            />
          ))}

          {/* Certificate Card */}
          <motion.div
            className="relative bg-gradient-to-br from-card via-card to-primary/5 rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden"
            initial={{ scale: 0.8, opacity: 0, y: 50 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", damping: 20, stiffness: 200 }}
          >
            {/* Close button */}
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 p-2 rounded-full bg-secondary/50 hover:bg-secondary transition-colors z-10"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Decorative border */}
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute inset-2 border-2 border-primary/20 rounded-2xl" />
              <div className="absolute inset-4 border border-accent/30 rounded-xl" />
            </div>

            <div className="p-8 text-center relative">
              {/* Trophy animation */}
              <motion.div
                className="mx-auto mb-6"
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", delay: 0.3 }}
              >
                <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-yellow-400 to-amber-500 flex items-center justify-center shadow-lg shadow-yellow-500/30">
                  <Trophy className="w-12 h-12 text-white" />
                </div>
              </motion.div>

              {/* Title */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <p className="text-sm font-medium text-primary uppercase tracking-wider mb-2">
                  Certificado de Conclusão
                </p>
                <h2 className="text-2xl font-bold text-foreground mb-1">
                  Parabéns, {userName}! 🎉
                </h2>
                <p className="text-muted-foreground text-sm mb-6">
                  Você completou com sucesso a trilha
                </p>
              </motion.div>

              {/* Track name */}
              <motion.div
                className="bg-primary/10 rounded-xl p-4 mb-6"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 }}
              >
                <h3 className="text-xl font-bold text-foreground mb-1">
                  {trackName}
                </h3>
                {certification && (
                  <div className="flex items-center justify-center gap-2 text-sm text-accent">
                    <Award className="w-4 h-4" />
                    <span>Certificação {certification}</span>
                  </div>
                )}
              </motion.div>

              {/* Certificate code */}
              <motion.div
                className="mb-6"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
              >
                <p className="text-xs text-muted-foreground mb-1">Código do Certificado</p>
                <code className="text-sm font-mono text-primary bg-primary/5 px-3 py-1 rounded">
                  {certificateCode}
                </code>
              </motion.div>

              {/* Actions */}
              <motion.div
                className="flex flex-col sm:flex-row gap-3 justify-center"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
              >
                <AnimatedButton variant="outline" onClick={handleShare}>
                  <Share2 className="w-4 h-4 mr-2" />
                  Compartilhar
                </AnimatedButton>
                <AnimatedButton onClick={handleClose}>
                  Continuar Jornada
                </AnimatedButton>
              </motion.div>
            </div>

            {/* Decorative corners */}
            <div className="absolute top-6 left-6 w-4 h-4 border-t-2 border-l-2 border-accent/40" />
            <div className="absolute top-6 right-6 w-4 h-4 border-t-2 border-r-2 border-accent/40" />
            <div className="absolute bottom-6 left-6 w-4 h-4 border-b-2 border-l-2 border-accent/40" />
            <div className="absolute bottom-6 right-6 w-4 h-4 border-b-2 border-r-2 border-accent/40" />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
