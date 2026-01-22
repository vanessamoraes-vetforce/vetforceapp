import { motion } from "framer-motion";
import { Play, VideoOff } from "lucide-react";
import { useState } from "react";
import { AnimatedButton } from "@/components/ui/animated-button";

export const TrailerSection = () => {
  const [isPlaying, setIsPlaying] = useState(false);

  const handlePlayClick = () => {
    // Em produção, isso abriria um vídeo real
    // Por enquanto, simulamos com um toast
    setIsPlaying(!isPlaying);
  };

  return (
    <section className="vetforce-section bg-gradient-to-br from-primary/5 via-transparent to-accent/5">
      <div className="vetforce-container">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Video/Placeholder */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative group"
          >
            <div className="relative aspect-video rounded-2xl overflow-hidden bg-secondary border-2 border-border shadow-vetforce-lg">
              {isPlaying ? (
                <div className="w-full h-full bg-black flex items-center justify-center">
                  <div className="text-white text-center">
                    <p className="mb-4">Vídeo de apresentação</p>
                    <p className="text-sm text-muted-foreground">Em breve: vídeo completo</p>
                  </div>
                </div>
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-primary/20 to-accent/20 flex flex-col items-center justify-center p-8">
                  <div className="mb-6 text-center">
                    <h3 className="text-2xl font-bold text-foreground mb-2">
                      Como Funciona VetForce
                    </h3>
                    <p className="text-muted-foreground max-w-md">
                      Você não precisa ser adestrador.
                      <br />
                      Só precisa entender seu cão.
                      <br />
                      Aqui você aprende no seu tempo, com respeito e ciência.
                    </p>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handlePlayClick}
                    className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg hover:shadow-xl transition-shadow"
                  >
                    <Play className="w-8 h-8 text-white fill-white ml-1" />
                  </motion.button>
                </div>
              )}
            </div>

            {/* Decorative elements */}
            <div className="absolute -top-4 -right-4 w-24 h-24 bg-accent/10 rounded-full blur-2xl" />
            <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-primary/10 rounded-full blur-2xl" />
          </motion.div>

          {/* Content */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="space-y-6"
          >
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                Entenda seu cão,{" "}
                <span className="text-gradient-primary">sem complicações</span>
              </h2>
              <p className="text-lg text-muted-foreground">
                O VetForce simplifica a educação canina com um método baseado em ciência, 
                desenhado para tutores comuns que querem resultados reais.
              </p>
            </div>

            <div className="space-y-4">
              {[
                {
                  title: "Método Científico",
                  description: "Baseado em reforço positivo, não em punição"
                },
                {
                  title: "No Seu Tempo",
                  description: "Aprenda no seu ritmo, com trilhas estruturadas"
                },
                {
                  title: "Resultados Reais",
                  description: "Técnicas práticas que funcionam no dia a dia"
                },
                {
                  title: "Certificação",
                  description: "Reconhecimento oficial de seu progresso"
                },
              ].map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="flex gap-4 items-start"
                >
                  <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center shrink-0 mt-1">
                    <div className="w-2 h-2 rounded-full bg-primary" />
                  </div>
                  <div>
                    <p className="font-bold text-foreground">{item.title}</p>
                    <p className="text-sm text-muted-foreground">{item.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4 }}
            >
              <AnimatedButton variant="hero" size="lg">
                Começar Grátis Agora
              </AnimatedButton>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
