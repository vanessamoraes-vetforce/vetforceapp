import { motion } from "framer-motion";
import { Award, CheckCircle2, Star } from "lucide-react";
import { ResponsiveImage } from "@/components/ui/responsive-image";
import badgeBronze from "@/assets/badge-bronze.png";
import badgeSilver from "@/assets/badge-silver.png";
import badgeGold from "@/assets/badge-gold.png";
import trophyShelf from "@/assets/trophy-shelf.png";

const certifications = [
  {
    name: "Essencial",
    title: "Certificação VetForce - Educação Canina Básica",
    description: "Fundamentos da cinotecnia e obediência base",
    badge: badgeBronze,
    color: "bronze",
    requirements: [
      "Trilhas A, B e C completas",
      "Avaliações aprovadas (80%+)",
      "Mínimo 10 horas de estudo",
    ],
  },
  {
    name: "Premium",
    title: "Certificação VetForce - Condutor Consciente",
    description: "Domínio completo de comportamento e treinamento",
    badge: badgeSilver,
    color: "silver",
    requirements: [
      "Todas as 7 trilhas completas",
      "Avaliações aprovadas (85%+)",
      "Mínimo 25 horas de estudo",
    ],
  },
  {
    name: "Master",
    title: "Certificação VetForce - Formação em Cinotecnia Aplicada",
    description: "Nível máximo de reconhecimento e status",
    badge: badgeGold,
    color: "gold",
    requirements: [
      "Certificação Premium",
      "Avaliação final aprovada (90%+)",
      "Projeto prático documentado",
    ],
  },
];

export const CertificationsSection = () => {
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
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent mb-4">
            <Award className="w-4 h-4" />
            <span className="text-sm font-medium">Reconhecimento oficial</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Certificações VetForce
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Conquiste certificados que comprovam sua evolução como condutor canino
          </p>
        </motion.div>

        {/* Certifications grid */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {certifications.map((cert, index) => (
            <motion.div
              key={cert.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.15 }}
              className={`relative vetforce-card-hover text-center ${
                cert.color === "gold" ? "ring-2 ring-accent/30" : ""
              }`}
            >
              {/* Popular badge for Master */}
              {cert.color === "gold" && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="vetforce-badge-gold flex items-center gap-1">
                    <Star className="w-3 h-3 fill-current" />
                    Exclusivo
                  </span>
                </div>
              )}

              {/* Badge image */}
              <ResponsiveImage
                src={cert.badge}
                alt={cert.name}
                width={96}
                height={96}
                sizes="96px"
                className="w-24 h-24 mx-auto mb-4 object-contain"
              />

              {/* Content */}
              <h3 className={`text-xl font-bold mb-2 ${
                cert.color === "bronze" ? "text-vetforce-bronze" :
                cert.color === "silver" ? "text-vetforce-silver" :
                "text-accent"
              }`}>
                {cert.name}
              </h3>
              <p className="text-sm text-foreground font-medium mb-2">
                {cert.title}
              </p>
              <p className="text-sm text-muted-foreground mb-6">
                {cert.description}
              </p>

              {/* Requirements */}
              <div className="text-left space-y-2">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Requisitos
                </p>
                {cert.requirements.map((req) => (
                  <div key={req} className="flex items-start gap-2 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
                    <span className="text-muted-foreground">{req}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Trophy shelf showcase */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-gradient-card rounded-2xl p-8 md:p-12"
        >
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h3 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
                Sua Prateleira de Conquistas
              </h3>
              <p className="text-muted-foreground mb-6">
                Colecione insígnias, certificados e selos exclusivos. 
                Mostre sua evolução e compartilhe suas conquistas nas redes sociais.
              </p>
              <ul className="space-y-3">
                {[
                  "Insígnias por trilha concluída",
                  "Pins exclusivos do Master",
                  "Certificados com ID único",
                  "Compartilhamento fácil",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-accent" />
                    <span className="text-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <ResponsiveImage
                src={trophyShelf}
                alt="Prateleira de conquistas"
                width={544}
                height={544}
                sizes="(max-width: 768px) 100vw, 50vw"
                className="w-full rounded-xl shadow-vetforce-lg"
              />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
