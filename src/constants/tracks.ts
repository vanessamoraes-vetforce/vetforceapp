// VetForce Academy - Single Source of Truth para Trilhas e Aulas

export type TrackId = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';
export type LessonStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
export type GuideType = 'border-collie' | 'labrador' | 'pastor-alemao' | 'srd';

export interface Step {
  id: string;
  title: string;
  content: string;
  tip?: string;
  warning?: string;
}

export interface Lesson {
  id: string;
  trackId: TrackId;
  order: number;
  title: string;
  description: string;
  duration: number; // em minutos
  xpReward: number;
  steps: Step[];
  commonMistakes: string[];
  quickFixes: string[];
  assessment: {
    questions: {
      id: string;
      question: string;
      options: string[];
      correctAnswer: number;
    }[];
    passingScore: number;
  };
}

export interface Track {
  id: TrackId;
  name: string;
  subtitle: string;
  description: string;
  guide: GuideType;
  color: string;
  lessonsCount: number;
  estimatedHours: number;
  certification?: string;
  prerequisites: TrackId[];
}

export const GUIDES: Record<GuideType, {
  name: string;
  role: string;
  personality: string;
  image: string;
}> = {
  'border-collie': {
    name: 'Max',
    role: 'Guia do Foco',
    personality: 'Estratégia e ciência',
    image: '/assets/guide-border-collie.png',
  },
  'labrador': {
    name: 'Buddy',
    role: 'Guia do Vínculo',
    personality: 'Motivação e acolhimento',
    image: '/assets/guide-labrador.png',
  },
  'pastor-alemao': {
    name: 'Thor',
    role: 'Guia da Estrutura',
    personality: 'Disciplina e consistência',
    image: '/assets/guide-pastor-alemao.png',
  },
  'srd': {
    name: 'Caramelo',
    role: 'Guia da Adaptabilidade',
    personality: 'Inclusão e realidade',
    image: '/assets/guide-srd.png',
  },
};

export const TRACKS: Record<TrackId, Track> = {
  A: {
    id: 'A',
    name: 'Fundamentos da Cinotecnia Moderna',
    subtitle: 'A base científica',
    description: 'Aprenda os princípios científicos do comportamento canino: aprendizagem, reforço positivo e como criar uma conexão saudável com seu cão.',
    guide: 'border-collie',
    color: 'primary',
    lessonsCount: 7,
    estimatedHours: 4,
    prerequisites: [],
  },
  B: {
    id: 'B',
    name: 'Leitura Corporal e Comunicação Canina',
    subtitle: 'Entenda seu cão',
    description: 'Domine a linguagem corporal canina: sinais de estresse, calma, excitação e como responder adequadamente.',
    guide: 'srd',
    color: 'accent',
    lessonsCount: 6,
    estimatedHours: 3,
    prerequisites: ['A'],
  },
  C: {
    id: 'C',
    name: 'Obediência Base',
    subtitle: 'Comandos essenciais',
    description: 'Ensine os comandos fundamentais com método científico: senta, deita, fica, vem, junto e mais.',
    guide: 'pastor-alemao',
    color: 'primary',
    lessonsCount: 9,
    estimatedHours: 6,
    certification: 'Essencial',
    prerequisites: ['A', 'B'],
  },
  D: {
    id: 'D',
    name: 'Guia, Passeio e Caminhada',
    subtitle: 'Passeios tranquilos',
    description: 'Aprenda a passear sem puxar, lidar com distrações e criar uma rotina de caminhadas prazerosa.',
    guide: 'labrador',
    color: 'accent',
    lessonsCount: 7,
    estimatedHours: 4,
    prerequisites: ['C'],
  },
  E: {
    id: 'E',
    name: 'Filhotes',
    subtitle: 'Do zero ao sucesso',
    description: 'Guia completo para filhotes: socialização, mordidas, banheiro, rotina e primeiros comandos.',
    guide: 'srd',
    color: 'warning',
    lessonsCount: 7,
    estimatedHours: 4,
    prerequisites: ['A'],
  },
  F: {
    id: 'F',
    name: 'Problemas Comuns',
    subtitle: 'Soluções práticas',
    description: 'Resolva os problemas mais frequentes: latidos, pular, destruição, medos e reatividade.',
    guide: 'pastor-alemao',
    color: 'destructive',
    lessonsCount: 7,
    estimatedHours: 5,
    certification: 'Premium',
    prerequisites: ['B', 'C'],
  },
  G: {
    id: 'G',
    name: 'Formação do Condutor',
    subtitle: 'Nível avançado',
    description: 'Formação completa em cinotecnia: planejamento, registro, generalização e preparação para certificação Master.',
    guide: 'border-collie',
    color: 'accent',
    lessonsCount: 7,
    estimatedHours: 6,
    certification: 'Master',
    prerequisites: ['C', 'D', 'F'],
  },
};

// Aulas da Trilha A - Fundamentos
export const TRACK_A_LESSONS: Lesson[] = [
  {
    id: 'A1',
    trackId: 'A',
    order: 1,
    title: 'Como o seu cão aprende',
    description: 'Entenda a mente do cão: como ele pensa, aprende e lembra de comportamentos.',
    duration: 20,
    xpReward: 50,
    steps: [
      {
        id: 'A1-1',
        title: 'O cão não funciona como você pensa',
        content: 'Seu cão não "obedece por vontade própria" ou porque quer "agradar você". O cão simplesmente repete comportamentos que geram consequências boas para ele. Se puxar a guia e ganhar atenção, vai puxar de novo. Se sentar e ganhar um petisco, vai sentar mais vezes. Tudo é sobre causa e efeito.',
        tip: 'O cão sempre pergunta: "O que eu ganho com isso?" Quando você responde essa pergunta com algo bom, o comportamento se repete.',
      },
      {
        id: 'A1-2',
        title: 'Reforço positivo: a palavra-chave',
        content: 'Reforço positivo é simples: quando o cão faz algo que você quer, dê algo bom para ele na hora (petisco, brinquedo, carinho). Isso aumenta a chance do comportamento acontecer novamente. NÃO é "soborno"—é como funciona o aprendizado de qualquer animal, incluindo humanos. Quando você recebe elogio, quer repetir. É a mesma coisa.',
        warning: 'Ignorar comportamentos ruins é tão importante quanto reforçar os bons.',
      },
      {
        id: 'A1-3',
        title: 'O que NUNCA fazer (métodos antigos)',
        content: 'Métodos antigos como grito, castigo físico, enforcadores ou "corrigir o cão" destroem a confiança e causam medo. Cães com medo podem ficar agressivos ou deprimidos. Não é "dominar"—é prejudicar. A boa notícia? Você não precisa disso. Reforço positivo é mais rápido, mais eficaz e constrói uma relação melhor com seu cão.',
        tip: 'Um cão educado com reforço positivo é mais equilibrado, confiante e feliz.',
      },
      {
        id: 'A1-4',
        title: 'Seu papel é ser um guia, não um "chefe"',
        content: 'Você não está "dominando" o cão. Você está sendo claro sobre o que quer, recompensando quando ele acerta e tentando novamente quando erra. É como ensinar uma criança. Quando o cão erra, significa que você ainda não foi claro o suficiente. Ajuste a forma de ensinar, não castigue o cão.',
        tip: 'A maioria dos "problemas de comportamento" é, na verdade, um problema de comunicação.',
      },
    ],
    commonMistakes: [
      'Punir o cão por comportamentos naturais (latir, cheirar, investigar)',
      'Esperar que o cão "saiba" sem ensinar (nenhum cão nasce sabendo)',
      'Usar força física ou grito para corrigir',
      'Ensinar de forma inconsistente (às vezes permite, às vezes não)',
    ],
    quickFixes: [
      'Recompense IMEDIATAMENTE (dentro de 1-2 segundos) o comportamento desejado',
      'Sempre termine uma sessão com sucesso e o cão feliz',
      'Seja consistente: todos os tutores devem usar as mesmas regras',
      'Mantenha sessões curtas (5-10 minutos) e divertidas',
    ],
    assessment: {
      questions: [
        {
          id: 'A1-Q1',
          question: 'Por que o cão repete comportamentos?',
          options: [
            'Porque quer agradar você',
            'Porque tem que obedecer',
            'Porque ganhou algo bom com isso',
            'Porque está com medo',
          ],
          correctAnswer: 2,
        },
        {
          id: 'A1-Q2',
          question: 'Quando o cão erra, o que você deve fazer?',
          options: [
            'Castigo físico para aprender rápido',
            'Gritar para ele entender',
            'Ajustar sua comunicação e tentar novamente',
            'Deixar de lado e voltar depois',
          ],
          correctAnswer: 2,
        },
        {
          id: 'A1-Q3',
          question: 'O que é reforço positivo?',
          options: [
            'Castigar o cão quando erra',
            'Dar algo bom quando o cão faz o que você quer',
            'Forçar o cão a obedecer',
            'Ignorar comportamentos ruins',
          ],
          correctAnswer: 1,
        },
      ],
      passingScore: 2,
    },
  },
  {
    id: 'A2',
    trackId: 'A',
    order: 2,
    title: 'O que todo cão precisa para ser feliz',
    description: 'Um cão feliz é aquele com comida, exercício, segurança e diversão. Saiba o que atender.',
    duration: 20,
    xpReward: 50,
    steps: [
      {
        id: 'A2-1',
        title: 'Comida, água e saúde',
        content: 'Básico mas essencial: seu cão precisa de comida de qualidade, água fresca sempre, e idas regulares ao veterinário. Um cão faminto, desidratado ou doente NÃO aprende bem e fica frustrado.',
        tip: 'Nunca use comida para "controlar" o cão. Use apenas para treino, além da alimentação normal.',
      },
      {
        id: 'A2-2',
        title: 'Exercício físico e descanso',
        content: 'Cada raça tem diferentes necessidades. Um Border Collie precisa de muito exercício (1-2h/dia), um Bulldog bem menos. Mas todos precisam sair, correr, farejar e gastar energia. Um cão sem exercício vira "destruidor de casa".',
        tip: 'Passeios permitem que o cão cheire (que é como ele "lê o jornal da rua"). Não é só caminhar rápido.',
      },
      {
        id: 'A2-3',
        title: 'Estímulo mental',
        content: 'Brinquedos de inteligência, jogos de farejar, treino—tudo isso estimula o cérebro. Um cão entediado desenvolve comportamentos ruins (destruir, latir, roer). Um cão ocupado é um cão feliz.',
        tip: 'Dedique 15-20 minutos por dia a estímulo mental. Vale brincar juntos.',
      },
      {
        id: 'A2-4',
        title: 'Segurança e confiança',
        content: 'Seu cão precisa de um espaço seguro, previsível e sem medo. Não deixe sozinho por muitas horas, não grite constantemente, não use força. Um cão com medo é um cão que não aprende.',
        warning: 'Isolamento, punição e imprevisibilidade causam ansiedade e agressão.',
      },
    ],
    commonMistakes: [
      'Exercitar demais o filhote (prejudica crescimento)',
      'Deixar o cão sem estímulo mental',
      'Achar que o cão é "rápido" demais para aprender (é falta de clareza na comunicação)',
      'Pular necessidades básicas para começar treino',
    ],
    quickFixes: [
      'Passeio de 20-30 min: 10 min caminhar, 20 min farejar e explorar',
      'Brinquedo interativo enquanto você trabalha',
      'Treininho rápido antes de sair ou chegar em casa',
      'Veterinário 1x ao ano (ou mais se filhote)',
    ],
    assessment: {
      questions: [
        {
          id: 'A2-Q1',
          question: 'Por que passeios com tempo para farejar são importantes?',
          options: [
            'Para que o cão se canse rápido',
            'Para que gaste XP',
            'Porque farejar é como o cão "lê" o mundo',
            'Não são importantes',
          ],
          correctAnswer: 2,
        },
        {
          id: 'A2-Q2',
          question: 'O que causa problemas comportamentais em cães?',
          options: [
            'Muita diversão',
            'Falta de exercício mental e físico',
            'Excesso de carinho',
            'Brinquedos novos',
          ],
          correctAnswer: 1,
        },
      ],
      passingScore: 2,
    },
  },
  {
    id: 'A3',
    trackId: 'A',
    order: 3,
    title: 'Aprendizagem: Como o cão REALMENTE aprende',
    description: 'Dois jeitos principais: associação e consequência. Aprenda a usar ambos.',
    duration: 25,
    xpReward: 75,
    steps: [
      {
        id: 'A3-1',
        title: 'Como os Cães Aprendem',
        content: 'Cães aprendem por associação. Eles conectam eventos, sons, cheiros e consequências. Entender isso é a base de todo treinamento eficaz.',
      },
      {
        id: 'A3-2',
        title: 'Condicionamento Clássico (Pavlov)',
        content: 'É a associação automática entre estímulos. Exemplo: o som da embalagem de petiscos (estímulo neutro) passa a causar salivação (resposta) porque foi associado à comida. Isso acontece sem esforço consciente do cão.',
        tip: 'Use isso a seu favor: associe coisas positivas a situações que o cão teme.',
      },
      {
        id: 'A3-3',
        title: 'Condicionamento Operante (Skinner)',
        content: 'O cão aprende que seu COMPORTAMENTO tem CONSEQUÊNCIAS. Se sentar gera petisco (reforço), ele vai sentar mais. Se pular é ignorado (sem reforço), ele vai pular menos.',
      },
      {
        id: 'A3-4',
        title: 'Os 4 Quadrantes',
        content: 'Reforço Positivo: adicionar algo bom (petisco). Reforço Negativo: remover algo ruim (soltar a guia tensa). Punição Positiva: adicionar algo ruim (bronca). Punição Negativa: remover algo bom (fim da brincadeira).',
        warning: 'Na cinotecnia ética, focamos em reforço positivo e evitamos punições.',
      },
      {
        id: 'A3-5',
        title: 'Na Prática',
        content: 'Use condicionamento clássico para criar associações positivas e operante para ensinar comportamentos específicos. Combine os dois para resultados poderosos.',
      },
    ],
    commonMistakes: [
      'Reforçar acidentalmente comportamentos indesejados',
      'Atrasar demais a recompensa',
      'Usar punição como primeira opção',
    ],
    quickFixes: [
      'Reforce dentro de 1-2 segundos do comportamento',
      'Seja consistente com as consequências',
      'Foque no que você QUER que o cão faça',
    ],
    assessment: {
      questions: [
        {
          id: 'A3-Q1',
          question: 'O cachorro saliva ao ouvir a embalagem de ração. Isso é:',
          options: [
            'Condicionamento operante',
            'Condicionamento clássico',
            'Comportamento instintivo',
            'Erro de treinamento',
          ],
          correctAnswer: 1,
        },
        {
          id: 'A3-Q2',
          question: 'O cão senta e recebe um petisco. Isso é:',
          options: [
            'Condicionamento clássico',
            'Punição positiva',
            'Reforço positivo',
            'Reforço negativo',
          ],
          correctAnswer: 2,
        },
        {
          id: 'A3-Q3',
          question: 'Qual quadrante deve ser evitado na cinotecnia ética?',
          options: [
            'Reforço positivo',
            'Reforço negativo',
            'Punição positiva',
            'Todas as opções',
          ],
          correctAnswer: 2,
        },
      ],
      passingScore: 2,
    },
  },
  {
    id: 'A4',
    trackId: 'A',
    order: 4,
    title: 'Reforço Positivo na Prática',
    description: 'Domine o timing, taxa de reforço e como fazer o reforço positivo funcionar.',
    duration: 30,
    xpReward: 75,
    steps: [
      {
        id: 'A4-1',
        title: 'O Poder do Timing',
        content: 'O momento exato do reforço determina o que você está ensinando. Reforce dentro de 1-2 segundos do comportamento desejado. Atrasar o reforço confunde o cão sobre o que está sendo recompensado.',
      },
      {
        id: 'A4-2',
        title: 'O Marker (Marcador)',
        content: 'Use um som (clique ou palavra como "Isso!") para marcar o exato momento do comportamento correto. O marker funciona como uma foto sonora do comportamento, permitindo reforço preciso.',
        tip: 'O marker deve sempre ser seguido de recompensa. Nunca use sem entregar o prêmio.',
      },
      {
        id: 'A4-3',
        title: 'Taxa de Reforço',
        content: 'No início, reforce TODA tentativa correta (reforço contínuo). Conforme o cão melhora, reforce de forma intermitente (variável). Isso torna o comportamento mais resistente.',
      },
      {
        id: 'A4-4',
        title: 'Tipos de Recompensa',
        content: 'Petiscos são os mais práticos, mas também use: brinquedos, brincadeiras, acesso ao ambiente, carinho (se o cão gostar). Varie para manter a motivação.',
      },
    ],
    commonMistakes: [
      'Usar o marker sem entregar recompensa',
      'Demorar mais de 2 segundos para reforçar',
      'Usar sempre a mesma recompensa',
      'Retirar reforço cedo demais',
    ],
    quickFixes: [
      'Pratique o timing com ajuda de vídeos',
      'Tenha petiscos sempre prontos na mão',
      'Descubra o que seu cão mais valoriza',
    ],
    assessment: {
      questions: [
        {
          id: 'A4-Q1',
          question: 'Em quanto tempo você deve reforçar após o comportamento?',
          options: ['5-10 segundos', '10-15 segundos', '1-2 segundos', 'Qualquer momento'],
          correctAnswer: 2,
        },
        {
          id: 'A4-Q2',
          question: 'O que é um marker?',
          options: [
            'Um tipo de coleira',
            'Um som que marca o comportamento correto',
            'Uma punição leve',
            'Um comando verbal',
          ],
          correctAnswer: 1,
        },
      ],
      passingScore: 2,
    },
  },
  {
    id: 'A5',
    trackId: 'A',
    order: 5,
    title: 'Recompensas, Motivação e Valor',
    description: 'Aprenda a escolher e usar recompensas que realmente motivam seu cão.',
    duration: 25,
    xpReward: 50,
    steps: [
      {
        id: 'A5-1',
        title: 'Hierarquia de Valor',
        content: 'Nem todas as recompensas têm o mesmo valor. Crie uma hierarquia: petiscos de baixo valor (ração), médio valor (biscoitos), alto valor (carne, queijo). Use recompensas de maior valor para comportamentos mais difíceis.',
      },
      {
        id: 'A5-2',
        title: 'Conhecendo Seu Cão',
        content: 'Cada cão tem preferências únicas. Alguns preferem brincar a comer. Observe o que faz os olhos do seu cão brilharem - isso é ouro para o treinamento.',
        tip: 'Faça um teste: ofereça 5 coisas diferentes e veja qual seu cão escolhe primeiro.',
      },
      {
        id: 'A5-3',
        title: 'Quando Usar Cada Recompensa',
        content: 'Comportamentos novos ou difíceis = alto valor. Comportamentos conhecidos em ambiente calmo = valor médio/baixo. Em ambientes com distrações = sempre alto valor.',
      },
      {
        id: 'A5-4',
        title: 'Motivação vs Saciação',
        content: 'Treine quando o cão está motivado (não logo após refeição). Mantenha sessões curtas para não saturar. Termine antes que o cão perca o interesse.',
      },
    ],
    commonMistakes: [
      'Usar sempre a mesma recompensa',
      'Treinar com cão saciado',
      'Usar recompensa de baixo valor em situações difíceis',
    ],
    quickFixes: [
      'Varie as recompensas para manter interesse',
      'Treine antes das refeições',
      'Observe o entusiasmo do seu cão',
    ],
    assessment: {
      questions: [
        {
          id: 'A5-Q1',
          question: 'Quando usar recompensas de alto valor?',
          options: [
            'Sempre, para motivar mais',
            'Nunca, causa dependência',
            'Para comportamentos difíceis ou em ambientes com distrações',
            'Apenas no início do treinamento',
          ],
          correctAnswer: 2,
        },
      ],
      passingScore: 1,
    },
  },
  {
    id: 'A6',
    trackId: 'A',
    order: 6,
    title: 'Sessões, Critérios e Progressão',
    description: 'Estruture seu treinamento para resultados consistentes e duradouros.',
    duration: 30,
    xpReward: 50,
    steps: [
      {
        id: 'A6-1',
        title: 'Anatomia de uma Sessão',
        content: 'Uma boa sessão tem: aquecimento (comportamentos conhecidos), trabalho novo (foco da sessão), resfriamento (terminar com sucesso). Duração ideal: 5-10 minutos.',
      },
      {
        id: 'A6-2',
        title: 'Definindo Critérios',
        content: 'Critério é o mínimo aceitável para reforço. Exemplo: para "senta", o critério inicial pode ser qualquer movimento de abaixar. Depois, exija que o bumbum toque o chão. Aumente gradualmente.',
      },
      {
        id: 'A6-3',
        title: 'Taxa de Sucesso',
        content: 'Mantenha 80% de taxa de sucesso. Se o cão está errando muito, você subiu o critério rápido demais. Volte um passo. Se está acertando 100%, pode aumentar o desafio.',
        tip: 'Anote suas sessões para acompanhar progresso.',
      },
      {
        id: 'A6-4',
        title: 'Os 3 D\'s da Progressão',
        content: 'Aumente um de cada vez: Distração (ambiente), Distância (do tutor), Duração (tempo do comportamento). Nunca aumente os três juntos.',
      },
    ],
    commonMistakes: [
      'Sessões muito longas',
      'Aumentar critério rápido demais',
      'Não ter critérios claros',
      'Aumentar múltiplos desafios ao mesmo tempo',
    ],
    quickFixes: [
      'Use um timer de 5 minutos',
      'Escreva seu critério antes da sessão',
      'Se falhar 2x seguidas, facilite',
    ],
    assessment: {
      questions: [
        {
          id: 'A6-Q1',
          question: 'Qual a taxa de sucesso ideal durante o treino?',
          options: ['50%', '60%', '80%', '100%'],
          correctAnswer: 2,
        },
        {
          id: 'A6-Q2',
          question: 'Os 3 D\'s da progressão são:',
          options: [
            'Distância, Duração, Dedicação',
            'Distração, Distância, Duração',
            'Dificuldade, Determinação, Diversão',
            'Disciplina, Distância, Desempenho',
          ],
          correctAnswer: 1,
        },
      ],
      passingScore: 2,
    },
  },
  {
    id: 'A7',
    trackId: 'A',
    order: 7,
    title: 'Erros Comuns e Como Corrigir',
    description: 'Identifique e corrija os erros mais frequentes no treinamento positivo.',
    duration: 25,
    xpReward: 50,
    steps: [
      {
        id: 'A7-1',
        title: 'Erro: Repetir Comandos',
        content: 'Se você diz "senta, senta, SENTA!", ensina o cão a esperar pela terceira vez. Dê o comando UMA vez, espere 3 segundos. Se não acontecer, ajude fisicamente ou use luring, então reforce.',
      },
      {
        id: 'A7-2',
        title: 'Erro: Suborno vs Reforço',
        content: 'Mostrar o petisco ANTES do comportamento é suborno. Mostrar DEPOIS é reforço. Suborno cria dependência da visão da comida. Esconda o petisco até o cão acertar.',
        tip: 'Mantenha petiscos em uma pochete ou bolso, não na mão visível.',
      },
      {
        id: 'A7-3',
        title: 'Erro: Treinar com Emoção Negativa',
        content: 'Se você está frustrado, cansado ou com pressa, PARE. Cães sentem nossas emoções. Treinar irritado contamina o aprendizado e danifica a relação.',
      },
      {
        id: 'A7-4',
        title: 'Erro: Falta de Consistência',
        content: 'Se "senta" significa coisas diferentes em momentos diferentes, o cão se confunde. Toda a família deve usar os mesmos comandos, critérios e consequências.',
      },
      {
        id: 'A7-5',
        title: 'Quando Procurar Ajuda',
        content: 'Procure um profissional se: comportamento agressivo, medo intenso, não há progresso após 2 semanas, problemas que afetam qualidade de vida.',
        warning: 'Nunca tente resolver agressividade sozinho. Procure um profissional qualificado.',
      },
    ],
    commonMistakes: [
      'Continuar treinando quando frustrado',
      'Esperar resultados imediatos',
      'Não buscar ajuda quando necessário',
    ],
    quickFixes: [
      'Faça uma pausa se sentir frustração',
      'Celebre pequenas vitórias',
      'Tenha uma rede de suporte (profissionais, comunidade)',
    ],
    assessment: {
      questions: [
        {
          id: 'A7-Q1',
          question: 'Qual a diferença entre suborno e reforço?',
          options: [
            'Não há diferença',
            'Suborno é mostrar o petisco antes, reforço é depois',
            'Suborno usa comida, reforço usa brinquedo',
            'Reforço é mais rápido',
          ],
          correctAnswer: 1,
        },
        {
          id: 'A7-Q2',
          question: 'O que fazer se você está frustrado durante o treino?',
          options: [
            'Continuar até conseguir',
            'Falar mais alto com o cão',
            'Parar e retomar quando estiver calmo',
            'Punir o cão',
          ],
          correctAnswer: 2,
        },
        {
          id: 'A7-Q3',
          question: 'Quando é essencial procurar um profissional?',
          options: [
            'Quando o cão não aprende "senta" em 1 dia',
            'Quando há comportamento agressivo ou medo intenso',
            'Quando o cão não gosta de petiscos',
            'Nunca, tudo pode ser resolvido em casa',
          ],
          correctAnswer: 1,
        },
      ],
      passingScore: 2,
    },
  },
];

export const getAllLessons = (): Lesson[] => {
  return [...TRACK_A_LESSONS];
};

export const getLessonsByTrack = (trackId: TrackId): Lesson[] => {
  return getAllLessons().filter(lesson => lesson.trackId === trackId);
};

export const getLesson = (lessonId: string): Lesson | undefined => {
  return getAllLessons().find(lesson => lesson.id === lessonId);
};

export const getTrack = (trackId: TrackId): Track => TRACKS[trackId];

export const TRACK_ORDER: TrackId[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
