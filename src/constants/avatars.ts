// Avatares de raças de cães disponíveis para seleção - Estilo Duolingo
import avatarBorderCollie from '@/assets/avatar-border-collie.png';
import avatarBelgianMalinois from '@/assets/avatar-belgian-malinois.png';
import avatarLabrador from '@/assets/avatar-labrador.png';
import avatarShihTzu from '@/assets/avatar-shih-tzu.png';
import avatarGoldenRetriever from '@/assets/avatar-golden-retriever.png';
import avatarRottweiler from '@/assets/avatar-rottweiler.png';
import avatarGermanShepherd from '@/assets/avatar-german-shepherd.png';
import avatarCaramelo from '@/assets/avatar-caramelo.png';
import avatarScruffy from '@/assets/avatar-scruffy.png';
import avatarPoodle from '@/assets/avatar-poodle.png';

export const DOG_AVATARS = [
  { key: 'border-collie', name: 'Border Collie', image: avatarBorderCollie, description: 'Inteligente e ágil' },
  { key: 'belgian-malinois', name: 'Pastor Belga Malinois', image: avatarBelgianMalinois, description: 'Atlético e leal' },
  { key: 'labrador', name: 'Labrador', image: avatarLabrador, description: 'Amigável e brincalhão' },
  { key: 'shih-tzu', name: 'Shih Tzu', image: avatarShihTzu, description: 'Carinhoso e elegante' },
  { key: 'golden-retriever', name: 'Golden Retriever', image: avatarGoldenRetriever, description: 'Dócil e companheiro' },
  { key: 'rottweiler', name: 'Rottweiler', image: avatarRottweiler, description: 'Forte e protetor' },
  { key: 'german-shepherd', name: 'Pastor Alemão', image: avatarGermanShepherd, description: 'Versátil e corajoso' },
  { key: 'caramelo', name: 'Vira-lata Caramelo', image: avatarCaramelo, description: 'Fiel e brasileiro' },
  { key: 'scruffy', name: 'Vira-lata Peludo', image: avatarScruffy, description: 'Divertido e único' },
  { key: 'poodle', name: 'Poodle', image: avatarPoodle, description: 'Elegante e esperto' },
] as const;

export type AvatarKey = typeof DOG_AVATARS[number]['key'];

// Dicas interativas dos avatares baseadas no contexto
export const AVATAR_TIPS: Record<string, string[]> = {
  dashboard: [
    "🐕 Dica: Manter uma rotina de treino é essencial para o sucesso!",
    "🎯 Que tal completar sua missão do dia? +50 XP te espera!",
    "🔥 Continue sua sequência de treinos para ganhar bônus!",
    "📚 Explore as trilhas e descubra novos conteúdos!",
    "🏆 Cada pequeno progresso conta. Parabéns por estar aqui!",
    "💪 O segredo é a consistência. Treine um pouquinho todo dia!",
    "⭐ Você sabia? Cães aprendem melhor com reforço positivo!",
  ],
  tracks: [
    "📖 Comece pelos fundamentos - eles são a base de tudo!",
    "🐾 Cada trilha foi pensada para seu aprendizado progressivo.",
    "⭐ Complete uma trilha para ganhar certificado!",
    "🎓 Não pule etapas, cada aula constrói sobre a anterior.",
    "🏅 Trilhas concluídas liberam conquistas especiais!",
  ],
  lesson: [
    "✅ Marque os passos conforme for praticando com seu cão.",
    "🐕 A prática faz o mestre - treine um pouquinho todo dia!",
    "💡 Dúvidas? Use o Coach IA para ajuda personalizada.",
    "🎯 Foco em um comando por vez para melhores resultados.",
    "⏰ Sessões curtas (5-10 min) são mais efetivas!",
  ],
  profile: [
    "👤 Mantenha seu perfil atualizado!",
    "📊 Acompanhe seu progresso e evolução.",
    "🏅 Suas conquistas ficam registradas aqui.",
    "📸 Compartilhe seu progresso nas redes sociais!",
  ],
  support: [
    "💬 Nossa equipe está aqui para ajudar!",
    "📝 Descreva sua dúvida com detalhes para uma resposta melhor.",
    "⏰ Respondemos em até 24 horas úteis.",
  ],
  ranking: [
    "🏆 O ranking é atualizado em tempo real!",
    "🔥 Mantenha sua sequência para subir posições!",
    "💪 Ganhe XP completando aulas e trilhas.",
    "⭐ Os Top 10 ganham destaque especial!",
  ],
};

export const getRandomTip = (context: keyof typeof AVATAR_TIPS): string => {
  const tips = AVATAR_TIPS[context] || AVATAR_TIPS.dashboard;
  return tips[Math.floor(Math.random() * tips.length)];
};

export const getAvatarByKey = (key: string | null | undefined) => {
  if (!key) return DOG_AVATARS[0];
  return DOG_AVATARS.find(a => a.key === key) || DOG_AVATARS[0];
};

export const getAvatarImage = (key: string | null | undefined): string => {
  return getAvatarByKey(key).image;
};
