// VetForce Academy - Single Source of Truth para Pricing
// NUNCA hardcode valores em componentes - sempre use estas constantes

export type PlanType = 'free' | 'essencial' | 'premium';

export interface PlanFeature {
  text: string;
  included: boolean;
  highlight?: boolean;
}

export interface Plan {
  id: PlanType;
  name: string;
  tagline: string;
  description: string;
  price: number;
  originalPrice?: number;
  billingPeriod: 'monthly' | 'yearly' | 'lifetime';
  features: PlanFeature[];
  ctaText: string;
  popular?: boolean;
  badge?: string;
}

export const PLANS: Record<PlanType, Plan> = {
  free: {
    id: 'free',
    name: 'Gratuito',
    tagline: 'Tudo que você precisa para começar, sem pagar nada.',
    description: 'Acesso completo à Trilha A com todos os recursos gamificados',
    price: 0,
    billingPeriod: 'monthly',
    features: [
      { text: 'Trilha A completa (7 aulas)', included: true },
      { text: 'Progresso salvo', included: true },
      { text: 'Mapa da trilha gamificado', included: true },
      { text: '1 rotina de treino guiada por dia', included: true },
      { text: 'Coach IA (limite básico)', included: true },
      { text: 'Certificado de participação', included: true },
      { text: 'Trilhas B-G', included: false },
      { text: 'Rotinas ilimitadas', included: false },
      { text: 'Coach IA sem limite', included: false },
    ],
    ctaText: 'Começar Grátis',
  },
  essencial: {
    id: 'essencial',
    name: 'Essencial',
    tagline: 'Para quem quer evoluir com consistência.',
    description: 'Todas as trilhas com recursos completos',
    price: 19.90,
    billingPeriod: 'monthly',
    popular: true,
    badge: 'Mais Popular',
    features: [
      { text: 'Tudo do plano Gratuito', included: true },
      { text: 'Trilhas A + B liberadas', included: true, highlight: true },
      { text: 'Rotinas de treino ilimitadas', included: true, highlight: true },
      { text: 'Coach IA sem limite', included: true, highlight: true },
      { text: 'Certificado VetForce Essencial', included: true, highlight: true },
      { text: 'Histórico completo do cão', included: true },
      { text: 'Trilhas C-G', included: false },
      { text: 'Certificado Premium', included: false },
    ],
    ctaText: 'Assinar Essencial',
  },
  premium: {
    id: 'premium',
    name: 'Premium',
    tagline: 'Treine com método, clareza e resultado.',
    description: 'Acesso total com certificações avançadas',
    price: 39.90,
    billingPeriod: 'monthly',
    features: [
      { text: 'Tudo do plano Essencial', included: true },
      { text: 'Todas as 7 trilhas (A-G)', included: true, highlight: true },
      { text: 'Avaliações completas', included: true, highlight: true },
      { text: 'Certificado Premium', included: true, highlight: true },
      { text: 'Ranking e conquistas avançadas', included: true },
      { text: 'Conteúdos extras práticos', included: true },
      { text: 'Suporte prioritário', included: true },
    ],
  },
};

export const getPlan = (planId: PlanType): Plan => PLANS[planId];

export const formatPrice = (price: number): string => {
  if (price === 0) return 'Grátis';
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(price);
};

export const PLAN_ORDER: PlanType[] = ['free', 'essencial', 'premium'];
