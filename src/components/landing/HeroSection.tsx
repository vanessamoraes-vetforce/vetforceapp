import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { AnimatedButton } from "@/components/ui/animated-button";
import { ResponsiveImage } from "@/components/ui/responsive-image";
import { Play, Star, Trophy, Users, Zap, Target, Award } from "lucide-react";
import heroImage from "@/assets/hero-main.jpg";

export const HeroSection = () => {
  const navigate = useNavigate();

  const handleStartFree = () => {
    navigate("/register");
  };

  const handleDemo = () => {
    const tracksSection = document.getElementById("trilhas");
    if (tracksSection) {
      tracksSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden bg-gradient-hero">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 right-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-10 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
      </div>

      <div className="vetforce-container relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left content */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center lg:text-left"
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-6"
            >
              <Star className="w-4 h-4 fill-accent text-accent" />
              <span className="text-sm font-medium">Adestramento positivo + gamificação</span>
            </motion.div>

            {/* Headline - Clear promise */}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight mb-6">
              Treine seu cão{" "}
              <span className="text-gradient-primary">passo a passo</span>
              <br />
              como um{" "}
              <span className="text-gradient-gold">jogo</span>
            </h1>

            {/* Subheadline - Value proposition */}
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-xl mx-auto lg:mx-0">
              Sem gritos. Sem dor. Sem confusão.
              <br />
              Método científico de reforço positivo, feito para tutores comuns.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-10">
              <AnimatedButton variant="hero" size="xl" onClick={handleStartFree}>
                Começar Grátis Agora
              </AnimatedButton>
              <AnimatedButton variant="outline" size="xl" className="gap-2" onClick={handleDemo}>
                <Play className="w-5 h-5" />
                Ver Como Funciona
              </AnimatedButton>
            </div>

            {/* Social proof */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="flex flex-wrap justify-center lg:justify-start gap-6 text-sm text-muted-foreground"
            >
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" />
                <span><strong className="text-foreground">2.500+</strong> tutores</span>
              </div>
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-accent" />
                <span><strong className="text-foreground">500+</strong> certificados</span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-accent fill-accent" />
                <span><strong className="text-foreground">4.9</strong> de avaliação</span>
              </div>
            </motion.div>
          </motion.div>

          {/* Right content - Hero image */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative"
          >
            <div className="relative">
              {/* Main image */}
              <ResponsiveImage
                src={heroImage}
                alt="VetForce Academy - Cinotecnia"
                width={584}
                height={329}
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 584px"
                priority
                className="w-full rounded-2xl shadow-vetforce-lg"
              />

              {/* Floating badge - XP */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.6 }}
                className="absolute -left-4 top-1/4 vetforce-card-hover p-3"
              >
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-full bg-gradient-gold flex items-center justify-center">
                    <Zap className="w-5 h-5 text-accent-foreground" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Hoje</p>
                    <p className="font-bold text-foreground">+150 XP</p>
                  </div>
                </div>
              </motion.div>

              {/* Floating badge - Streak */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.8 }}
                className="absolute -right-4 bottom-1/3 vetforce-card-hover p-3"
              >
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center">
                    <span className="text-lg">🔥</span>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Sequência</p>
                    <p className="font-bold text-foreground">7 dias</p>
                  </div>
                </div>
              </motion.div>

              {/* Floating badge - Achievement */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1 }}
                className="absolute -left-2 -bottom-4 vetforce-card-hover p-3"
              >
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-full bg-success/20 flex items-center justify-center">
                    <Award className="w-5 h-5 text-success" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Conquistou</p>
                    <p className="font-bold text-foreground text-sm">Trilha A ✓</p>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>

        {/* Quick value props */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16"
        >
          {[
            { icon: Target, title: "Trilhas Guiadas", desc: "7 trilhas com aulas passo a passo" },
            { icon: Zap, title: "Progresso Salvo", desc: "Continue de onde parou, sempre" },
            { icon: Award, title: "Certificações", desc: "Conquiste certificados e pins" },
          ].map((item, i) => (
            <div key={item.title} className="vetforce-card-hover text-center">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
                <item.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-bold text-foreground mb-1">{item.title}</h3>
              <p className="text-sm text-muted-foreground">{item.desc}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};
