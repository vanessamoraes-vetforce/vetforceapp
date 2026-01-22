import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, CheckCircle2, Zap, Eye } from 'lucide-react';
import { useProgress } from '@/hooks/useProgress';
import { useToast } from '@/hooks/use-toast';
import { Lesson, TrackId } from '@/constants/tracks';

interface TrackMapProps {
  lessons: Lesson[];
  trackId: TrackId;
  currentLessonId?: string;
}

// Posições dos nós no mapa (zig-zag style Duolingo)
// Geradas dinamicamente baseado no número de aulas
const generateNodePositions = (count: number) => {
  const positions = [];
  for (let i = 0; i < count; i++) {
    if (count <= 7) {
      // Usar posições pré-definidas para até 7 aulas
      const presetPositions = [
        { x: 15, y: 75 },
        { x: 30, y: 55 },
        { x: 20, y: 35 },
        { x: 45, y: 25 },
        { x: 60, y: 40 },
        { x: 70, y: 60 },
        { x: 85, y: 35 },
      ];
      positions.push(presetPositions[i] || { x: 15 + i * 10, y: 50 });
    } else {
      // Layout automático para mais aulas
      const row = Math.floor(i / 4);
      const col = i % 4;
      positions.push({
        x: 15 + col * 25,
        y: 25 + row * 30,
      });
    }
  }
  return positions;
};

type NodeState = 'locked' | 'available' | 'current' | 'completed' | 'reviewed';

interface MapNode {
  id: string;
  lessonId: string;
  position: { x: number; y: number };
  state: NodeState;
  lesson: Lesson;
  order: number;
}

const MapNodeButton = ({
  node,
  onNavigate,
}: {
  node: MapNode;
  onNavigate: (lessonId: string, state: NodeState) => void;
}) => {
  const stateColors: Record<NodeState, string> = {
    locked: 'bg-muted text-muted-foreground opacity-50',
    available: 'bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20',
    current: 'bg-accent text-accent-foreground shadow-lg shadow-accent/40 ring-2 ring-accent',
    completed: 'bg-success text-success-foreground',
    reviewed: 'bg-secondary text-secondary-foreground border-2 border-success',
  };

  const isClickable = node.state !== 'locked';

  const getIcon = () => {
    if (node.state === 'locked') return <Lock className="w-5 h-5" />;
    if (node.state === 'completed') return <CheckCircle2 className="w-5 h-5" />;
    if (node.state === 'reviewed') return <Eye className="w-5 h-5" />;
    if (node.state === 'current') return <Zap className="w-5 h-5" />;
    return <span className="font-bold">{node.order}</span>;
  };

  const animationConfig =
    node.state === 'available'
      ? { scale: [1, 1.05, 1], transition: { duration: 2, repeat: Infinity } }
      : node.state === 'current'
        ? {
            scale: [1, 1.08, 1],
            boxShadow: ['0 0 0 0 rgba(var(--accent), 0.4)', '0 0 0 10px rgba(var(--accent), 0)'],
            transition: { duration: 1.5, repeat: Infinity },
          }
        : {};

  return (
    <motion.button
      whileHover={isClickable ? { scale: 1.15 } : {}}
      whileTap={isClickable ? { scale: 0.9 } : {}}
      animate={animationConfig}
      onClick={() => onNavigate(node.lessonId, node.state)}
      disabled={!isClickable}
      className={`absolute w-14 h-14 rounded-full flex items-center justify-center font-bold text-sm transition-all transform-gpu ${stateColors[node.state]} cursor-${isClickable ? 'pointer' : 'not-allowed'}`}
      style={{
        left: `${node.position.x}%`,
        top: `${node.position.y}%`,
        transform: 'translate(-50%, -50%)',
      }}
      aria-label={`Aula ${node.id}: ${node.lesson.title} (${node.state})`}
      title={node.lesson.title}
    >
      <div className="flex items-center justify-center">{getIcon()}</div>
    </motion.button>
  );
};

const SVGPath = ({ nodes }: { nodes: MapNode[] }) => {
  let pathData = '';

  nodes.forEach((node, index) => {
    const x = node.position.x;
    const y = node.position.y;

    if (index === 0) {
      pathData += `M ${x} ${y}`;
    } else {
      const prevNode = nodes[index - 1];
      const prevX = prevNode.position.x;
      const prevY = prevNode.position.y;

      const controlX = (prevX + x) / 2;
      const controlY = (prevY + y) / 2 + (index % 2 === 0 ? 10 : -10);

      pathData += ` Q ${controlX} ${controlY} ${x} ${y}`;
    }
  });

  return (
    <svg
      className="absolute inset-0 w-full h-full"
      viewBox="0 0 100 100"
      preserveAspectRatio="xMidYMid slice"
      style={{ pointerEvents: 'none' }}
    >
      <path
        d={pathData}
        stroke="currentColor"
        strokeWidth="0.8"
        fill="none"
        className="text-muted-foreground/30"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export const TrackMap = ({ lessons, trackId, currentLessonId }: TrackMapProps) => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { getLessonProgress } = useProgress();

  if (lessons.length === 0) {
    return null;
  }

  const nodePositions = generateNodePositions(lessons.length);

  // Construir array de nós do mapa
  const mapNodes: MapNode[] = lessons.map((lesson, index) => {
    const lessonProgress = getLessonProgress(lesson.id);
    const isCompleted = lessonProgress?.status === 'completed';
    const isCurrent = lesson.id === currentLessonId;

    // Determinar estado do nó
    let state: NodeState = 'locked';
    if (index === 0) {
      if (isCurrent) {
        state = 'current';
      } else if (isCompleted) {
        state = 'reviewed'; // Já foi concluída
      } else {
        state = 'available';
      }
    } else {
      const prevLesson = lessons[index - 1];
      const prevProgress = getLessonProgress(prevLesson.id);
      const prevCompleted = prevProgress?.status === 'completed';

      if (prevCompleted) {
        if (isCurrent) {
          state = 'current';
        } else if (isCompleted) {
          state = 'reviewed';
        } else {
          state = 'available';
        }
      }
    }

    return {
      id: lesson.id,
      lessonId: lesson.id,
      position: nodePositions[index],
      state,
      lesson,
      order: index + 1,
    };
  });

  const handleNodeNavigate = (lessonId: string, state: NodeState) => {
    if (state === 'locked') {
      toast({
        title: '🔒 Aula Bloqueada',
        description: 'Complete a aula anterior para desbloquear!',
        variant: 'default',
      });
      return;
    }

    navigate(`/tracks/${trackId}/lessons/${lessonId}`);
  };

  // Contar progresso
  const completedCount = mapNodes.filter((n) => n.state === 'completed' || n.state === 'reviewed').length;
  const totalCount = mapNodes.length;
  const progressPercent = Math.round((completedCount / totalCount) * 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="vetforce-card mb-8"
    >
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-xl font-bold text-foreground mb-1">Mapa da Trilha</h2>
        <p className="text-sm text-muted-foreground mb-4">Sua jornada de aprendizado</p>

        {/* Progress bar */}
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <div className="flex justify-between text-xs font-medium mb-1">
              <span className="text-foreground">Progresso</span>
              <span className="text-muted-foreground">
                {completedCount}/{totalCount} concluídas
              </span>
            </div>
            <div className="w-full bg-secondary rounded-full h-2 overflow-hidden">
              <motion.div
                className="bg-success h-full rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Map container */}
      <div className="relative w-full bg-gradient-to-br from-secondary/20 to-secondary/10 rounded-xl overflow-hidden aspect-video">
        {/* Background texture effect */}
        <div className="absolute inset-0 bg-grid-small opacity-5" />

        {/* SVG Path */}
        <SVGPath nodes={mapNodes} />

        {/* Nodes */}
        {mapNodes.map((node) => (
          <MapNodeButton
            key={node.id}
            node={node}
            onNavigate={handleNodeNavigate}
          />
        ))}
      </div>

      {/* Legend/Info */}
      <div className="mt-4 grid grid-cols-2 md:grid-cols-5 gap-3 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-primary" />
          <span className="text-muted-foreground">Disponível</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-accent ring-2 ring-accent" />
          <span className="text-muted-foreground">Atual</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-success" />
          <span className="text-muted-foreground">Concluído</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-secondary border-2 border-success" />
          <span className="text-muted-foreground">Revisado</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-muted" />
          <span className="text-muted-foreground">Bloqueado</span>
        </div>
      </div>
    </motion.div>
  );
};

export default TrackMap;
