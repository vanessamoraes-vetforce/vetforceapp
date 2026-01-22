import { motion } from "framer-motion";
import { BookOpen, Target, Trophy, Award, Sparkles, CheckCircle2 } from "lucide-react";

const steps = [
  {
    icon: BookOpen,
    title: "Aprenda",
    description: "Aulas passo a passo com base científica. Sem vídeos longos, direto ao ponto.",
    color: "primary",
  },
  {
    icon: Target,
    title: "Pratique",
    description: "Checklists práticos para aplicar com seu cão. Progresso salvo automaticamente.",
    color: "accent",
  },
  {
    icon: Sparkles,
    title: "Evolua",
    description: "Ganhe XP, mantenha sua sequência e suba de nível como em um jogo.",
    color: "primary",
  },
  {
    icon: Award,
    title: "Certifique",
    description: "Conquiste certificações reconhecidas e compartilhe suas conquistas.",
    color: "accent",
  },
];

export const HowItWorksSection = () => {
  return (
    <section className="vetforce-section bg-background">
      <div className="vetforce-container">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Como Funciona
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Um método comprovado em 4 passos para você evoluir como condutor canino
          </p>
        </motion.div>

        {/* Steps - 4 columns on desktop */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, index) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="relative"
            >
              {/* Connector line */}
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-12 left-1/2 w-full h-0.5 bg-gradient-to-r from-primary/30 to-transparent" />
              )}

              <div className="vetforce-card-hover text-center relative z-10 h-full">
                {/* Step number */}
                <div className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-gradient-gold flex items-center justify-center text-sm font-bold text-accent-foreground shadow-sm">
                  {index + 1}
                </div>

                {/* Icon */}
                <div
                  className={`w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center ${
                    step.color === "primary"
                      ? "bg-primary/10 text-primary"
                      : "bg-accent/10 text-accent"
                  }`}
                >
                  <step.icon className="w-8 h-8" />
                </div>

                {/* Content */}
                <h3 className="text-lg font-bold text-foreground mb-2">
                  {step.title}
                </h3>
                <p className="text-sm text-muted-foreground">{step.description}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Benefits summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-12 p-6 rounded-2xl bg-primary/5 border border-primary/10"
        >
          <div className="flex flex-wrap justify-center gap-6 text-sm">
            {[
              "Método baseado em ciência",
              "Reforço positivo",
              "Progresso gamificado",
              "Certificações oficiais",
            ].map((item) => (
              <div key={item} className="flex items-center gap-2 text-foreground">
                <CheckCircle2 className="w-4 h-4 text-success" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};
