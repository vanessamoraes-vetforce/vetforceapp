import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { TRACKS, TRACK_ORDER, GUIDES } from "@/constants/tracks";
import { Lock, CheckCircle2, Clock, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ResponsiveImage } from "@/components/ui/responsive-image";
import guideBorderCollie from "@/assets/guide-border-collie.png";
import guideLabrador from "@/assets/guide-labrador.png";
import guidePastorAlemao from "@/assets/guide-pastor-alemao.png";
import guideSrd from "@/assets/guide-srd.png";

const guideImages: Record<string, string> = {
  'border-collie': guideBorderCollie,
  'labrador': guideLabrador,
  'pastor-alemao': guidePastorAlemao,
  'srd': guideSrd,
};

export const TracksSection = () => {
  const navigate = useNavigate();

  const handleStartTrack = (trackId: string) => {
    navigate("/register");
  };

  const handleUnlockAll = () => {
    navigate("/register");
  };

  return (
    <section className="vetforce-section bg-secondary/30">
      <div className="vetforce-container">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            7 Trilhas de Conhecimento
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Do iniciante ao condutor avançado. Cada trilha te prepara para a próxima.
          </p>
        </motion.div>

        {/* Tracks grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {TRACK_ORDER.map((trackId, index) => {
            const track = TRACKS[trackId];
            const guide = GUIDES[track.guide];
            const isLocked = index > 0;

            return (
              <motion.div
                key={trackId}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className={`vetforce-card-hover relative overflow-hidden ${
                  isLocked ? "opacity-75" : ""
                }`}
              >
                {/* Track letter badge */}
                <div className="absolute top-4 right-4 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-lg">
                  {trackId}
                </div>

                {/* Lock overlay for locked tracks */}
                {isLocked && (
                  <div className="absolute top-4 left-4">
                    <Lock className="w-5 h-5 text-muted-foreground" />
                  </div>
                )}

                {/* Guide avatar */}
                <div className="flex items-start gap-4 mb-4">
                  <ResponsiveImage
                    src={guideImages[track.guide]}
                    alt={guide.name}
                    width={64}
                    height={64}
                    sizes="64px"
                    className="w-16 h-16 rounded-xl object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-foreground text-lg leading-tight mb-1">
                      {track.name}
                    </h3>
                    <p className="text-sm text-primary font-medium">{track.subtitle}</p>
                  </div>
                </div>

                {/* Description */}
                <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                  {track.description}
                </p>

                {/* Meta info */}
                <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
                  <div className="flex items-center gap-1">
                    <BookOpen className="w-4 h-4" />
                    <span>{track.lessonsCount} aulas</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>{track.estimatedHours}h</span>
                  </div>
                </div>

                {/* Certification badge */}
                {track.certification && (
                  <div className="mb-4">
                    <span className={`vetforce-badge ${
                      track.certification === 'Essencial' ? 'vetforce-badge-bronze' :
                      track.certification === 'Premium' ? 'vetforce-badge-silver' :
                      'vetforce-badge-gold'
                    }`}>
                      <CheckCircle2 className="w-3 h-3" />
                      Certificação {track.certification}
                    </span>
                  </div>
                )}

                {/* CTA */}
                <Button 
                  variant={isLocked ? "outline" : "default"} 
                  className="w-full"
                  onClick={() => handleStartTrack(trackId)}
                >
                  {isLocked ? "Ver Demonstração" : "Começar Trilha"}
                </Button>

                {/* Guide tip */}
                <div className="mt-4 pt-4 border-t border-border">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="font-medium text-primary">{guide.name}:</span>
                    <span>"{guide.personality}"</span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center mt-12"
        >
          <Button variant="hero" size="xl" onClick={handleUnlockAll}>
            Desbloquear Todas as Trilhas
          </Button>
        </motion.div>
      </div>
    </section>
  );
};
