import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { PLANS, PLAN_ORDER, formatPrice, type PlanType } from "@/constants/pricing";
import { AnimatedButton } from "@/components/ui/animated-button";
import { CheckCircle2, X, Star, Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export const PricingSection = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  const handleSelectPlan = async (planId: PlanType) => {
    if (planId === 'free') {
      navigate("/register");
      return;
    }

    if (!user) {
      navigate("/register", { state: { selectedPlan: planId } });
      return;
    }

    setLoadingPlan(planId);
    try {
      const { data, error } = await supabase.functions.invoke('create-checkout', {
        body: { planId }
      });
      
      if (error) throw error;
      if (data?.url) {
        window.open(data.url, '_blank');
      }
    } catch (error: any) {
      toast({
        title: "Erro ao iniciar pagamento",
        description: error.message || "Tente novamente mais tarde.",
        variant: "destructive",
      });
    } finally {
      setLoadingPlan(null);
    }
  };

  return (
    <section className="vetforce-section bg-secondary/30">
      <div className="vetforce-container">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Escolha Seu Nível de Evolução
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Comece grátis com degustação. Evolua quando estiver pronto para resultados reais.
          </p>
        </motion.div>

        {/* Pricing cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PLAN_ORDER.map((planId, index) => {
            const plan = PLANS[planId];
            const isPopular = plan.popular;
            const isFree = planId === 'free';

            return (
              <motion.div
                key={planId}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className={`relative vetforce-card flex flex-col ${
                  isPopular ? "ring-2 ring-primary shadow-vetforce-lg scale-105 z-10" : ""
                }`}
              >
                {/* Badge */}
                {plan.badge && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${
                      isPopular ? "bg-primary text-primary-foreground" : "bg-gradient-gold text-accent-foreground"
                    }`}>
                      {isPopular && <Star className="w-3 h-3 fill-current" />}
                      {plan.badge}
                    </span>
                  </div>
                )}

                {/* Plan name */}
                <h3 className="text-xl font-bold mb-1 text-foreground">
                  {plan.name}
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {plan.tagline}
                </p>

                {/* Price */}
                <div className="mb-6">
                  {plan.originalPrice && (
                    <span className="text-sm text-muted-foreground line-through">
                      {formatPrice(plan.originalPrice)}
                    </span>
                  )}
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-bold text-foreground">
                      {formatPrice(plan.price)}
                    </span>
                    {plan.price > 0 && (
                      <span className="text-sm text-muted-foreground">/mês</span>
                    )}
                  </div>
                </div>

                {/* What's included vs blocked indicator for Free */}
                {isFree && (
                  <div className="mb-4 p-3 rounded-lg bg-primary/5 border border-primary/20">
                    <div className="flex items-center gap-2 text-sm text-primary">
                      <Star className="w-4 h-4" />
                      <span className="font-medium">Porta de entrada perfeita</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Acesso completo à Trilha A com todos os recursos.
                    </p>
                  </div>
                )}

                {/* Features */}
                <ul className="space-y-2 flex-1 mb-6">
                  {plan.features.map((feature) => (
                    <li
                      key={feature.text}
                      className={`flex items-start gap-2 text-sm ${
                        feature.included ? "text-foreground" : "text-muted-foreground/60"
                      }`}
                    >
                      {feature.included ? (
                        <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${
                          feature.highlight ? "text-accent" : "text-success"
                        }`} />
                      ) : (
                        <X className="w-4 h-4 shrink-0 mt-0.5 text-muted-foreground/40" />
                      )}
                      <span className={`${feature.highlight ? "font-medium" : ""} ${!feature.included ? "line-through" : ""}`}>
                        {feature.text}
                      </span>
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                <AnimatedButton
                  variant={isPopular ? "hero" : isFree ? "outline" : "default"}
                  className="w-full"
                  onClick={() => handleSelectPlan(planId)}
                  disabled={loadingPlan === planId}
                >
                  {loadingPlan === planId ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      Aguarde...
                    </>
                  ) : (
                    plan.ctaText
                  )}
                </AnimatedButton>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
