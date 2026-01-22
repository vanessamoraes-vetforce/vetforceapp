import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, CheckCircle2 } from 'lucide-react';
import { useProgress } from '@/hooks/useProgress';
import { useToast } from '@/hooks/use-toast';
import { Lesson } from '@/constants/tracks';

interface TrackMapAProps {
  lessons: Lesson[];
  trackId: string;
}

// Posições dos nós no mapa (zig-zag style Duolingo)
const NODE_POSITIONS = [
  { x: 15, y: 75 },   // A1
  { x: 30, y: 55 },   // A2
  { x: 20, y: 35 },   // A3
  { x: 45, y: 25 },   // A4
  { x: 60, y: 40 },   // A5
  { x: 70, y: 60 },   // A6
  { x: 85, y: 35 },   // A7
];

type NodeState = 'locked' | 'available' | 'completed';

interface MapNode {
  id: string;
  lessonId: string;
  position: { x: number; y: number };
  state: NodeState;
  lesson: Lesson;
}

const MapNodeButton = ({
  node,
  onNavigate,
}: {
  node: MapNode;
  onNavigate: (lessonId: string, state: NodeState) => void;
}) => {
  const stateColors = {
    locked: 'bg-muted text-muted-foreground opacity-50',
    available: 'bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20',
    completed: 'bg-success text-success-foreground',
  };

  const isClickable = node.state !== 'locked';

  return (
    <motion.button
      whileHover={isClickable ? { scale: 1.1 } : {}}
      whileTap={isClickable ? { scale: 0.95 } : {}}
      animate={{
        scale: node.state === 'available' ? [1, 1.03, 1] : 1,
      }}
      transition={{
        scale:
          node.state === 'available'
            ? { duration: 2, repeat: Infinity, ease: 'easeInOut' }
            : {},
      }}
      onClick={() => onNavigate(node.lessonId, node.state)}
      disabled={!isClickable}
      className={`absolute w-12 h-12 rounded-full flex items-center justify-center font-bold text-sm transition-all transform-gpu ${stateColors[node.state]} cursor-pointer`}
      style={{
        left: `${node.position.x}%`,
        top: `${node.position.y}%`,
        transform: 'translate(-50%, -50%)',
      }}
      aria-label={`Aula ${node.id}: ${node.lesson.title} (${node.state})`}
      title={node.lesson.title}
    >
      <div className="flex items-center justify-center">
        {node.state === 'locked' && <Lock className="w-5 h-5" />}
        {node.state === 'completed' && <CheckCircle2 className="w-5 h-5" />}
        {node.state === 'available' && <span>{node.id}</span>}
        {node.state !== 'available' && node.state !== 'locked' && (
          <span>{node.id}</span>
        )}
      </div>
    </motion.button>
  );
};

const SVGPath = ({ nodes }: { nodes: MapNode[] }) => {
  // Gerar path curvo conectando os nós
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

      // Control points para curva suave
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

export const TrackMapA = ({ lessons, trackId }: TrackMapAProps) => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { getLessonProgress, getTrackProgress } = useProgress();

  // Validar trackId
  if (trackId !== 'A') {
    return null;
  }

  // Construir array de nós do mapa
  const mapNodes: MapNode[] = lessons.map((lesson, index) => {
    const lessonProgress = getLessonProgress(lesson.id);
    const isCompleted = lessonProgress?.status === 'completed';

    // Lógica de desbloqueio: A1 sempre disponível, resto depende da anterior
    let state: NodeState = 'locked';
    if (index === 0) {
      state = isCompleted ? 'completed' : 'available';
    } else {
      const prevLesson = lessons[index - 1];
      const prevProgress = getLessonProgress(prevLesson.id);
      const prevCompleted = prevProgress?.status === 'completed';

      if (prevCompleted) {
        state = isCompleted ? 'completed' : 'available';
      }
    }

    return {
      id: lesson.id,
      lessonId: lesson.id,
      position: NODE_POSITIONS[index],
      state,
      lesson,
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
  const completedCount = mapNodes.filter((n) => n.state === 'completed').length;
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
        <p className="text-sm text-muted-foreground mb-4">
          Conquiste o Comando: Fundamentos da Cinotecnia
        </p>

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
      <div className="mt-4 grid grid-cols-3 gap-3 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-primary" />
          <span className="text-muted-foreground">Disponível</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-success" />
          <span className="text-muted-foreground">Concluído</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-muted" />
          <span className="text-muted-foreground">Bloqueado</span>
        </div>
      </div>
    </motion.div>
  );
};

export default TrackMapA;
