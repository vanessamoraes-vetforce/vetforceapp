import { useParams, useNavigate, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AppHeader } from '@/components/layout/AppHeader';
import { AnimatedButton } from '@/components/ui/animated-button';
import { AnimatedProgress } from '@/components/ui/animated-progress';
import { AnimatedCheckbox } from '@/components/ui/animated-checkbox';
import { Button } from '@/components/ui/button';
import { XpGainToast } from '@/components/ui/xp-gain-toast';
import { ConfettiCelebration } from '@/components/ui/confetti-celebration';
import { TRACKS, TRACK_A_LESSONS, GUIDES, TrackId } from '@/constants/tracks';
import { useAuth } from '@/hooks/useAuth';
import { useProgress } from '@/hooks/useProgress';
import { ROUTES } from '@/lib/navigation';
import { useToast } from '@/hooks/use-toast';
import { useSound } from '@/hooks/useSound';
import { supabase } from '@/integrations/supabase/client';
import { 
  ChevronLeft, ChevronRight, CheckCircle2, AlertTriangle, 
  Lightbulb, RotateCcw, Trophy, BookOpen, X
} from 'lucide-react';
import guideBorderCollie from '@/assets/guide-border-collie.png';
import guideLabrador from '@/assets/guide-labrador.png';
import guidePastorAlemao from '@/assets/guide-pastor-alemao.png';
import guideSrd from '@/assets/guide-srd.png';

const guideImages: Record<string, string> = {
  'border-collie': guideBorderCollie,
  'labrador': guideLabrador,
  'pastor-alemao': guidePastorAlemao,
  'srd': guideSrd,
};

const Lesson = () => {
  let { trackId, lessonId, id } = useParams<{ trackId?: string; lessonId?: string; id?: string }>();
  
  // Suportar ambos os parâmetros lessonId e id
  const finalLessonId = lessonId || id;
  // Default trackId para "A" se não fornecido
  const finalTrackId = (trackId || "A") as TrackId;
  
  const navigate = useNavigate();
  const { toast } = useToast();
  const { profile, user } = useAuth();
  const { playSound } = useSound();
  const { completeLesson, getLessonProgress, updateStreak } = useProgress();

  const track = TRACKS[finalTrackId];
  const lessons = finalTrackId === 'A' ? TRACK_A_LESSONS : [];
  const lesson = lessons.find(l => l.id === finalLessonId);
  const lessonIndex = lessons.findIndex(l => l.id === finalLessonId);
  const guide = track ? GUIDES[track.guide] : null;

  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [checkedSteps, setCheckedSteps] = useState<Set<string>>(new Set());
  const [showAssessment, setShowAssessment] = useState(false);
  const [assessmentAnswers, setAssessmentAnswers] = useState<Record<string, number>>({});
  const [assessmentSubmitted, setAssessmentSubmitted] = useState(false);
  const [showXpToast, setShowXpToast] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [xpAmount, setXpAmount] = useState(0);
  const [isSaving, setIsSaving] = useState(false);

  // Detectar se é modo revisão (aula já concluída)
  const lessonProgress = getLessonProgress(finalLessonId!);
  const isReviewMode = lessonProgress?.status === 'completed';

  if (!track || !lesson) {
    return (
      <div className="min-h-screen bg-background">
        <AppHeader />
        <div className="vetforce-container py-8 text-center">
          <h1 className="text-2xl font-bold mb-4">Aula não encontrada</h1>
          <Button onClick={() => navigate(ROUTES.TRACKS)}>Voltar para Trilhas</Button>
        </div>
      </div>
    );
  }

  const currentStep = lesson.steps[currentStepIndex];
  const progressPercent = Math.round(((currentStepIndex + 1) / lesson.steps.length) * 100);
  const allStepsChecked = lesson.steps.every(s => checkedSteps.has(s.id));
  const nextLesson = lessons[lessonIndex + 1];

  const handleStepCheck = (stepId: string, checked: boolean) => {
    const newChecked = new Set(checkedSteps);
    if (checked) {
      newChecked.add(stepId);
    } else {
      newChecked.delete(stepId);
    }
    setCheckedSteps(newChecked);
  };

  const handleNextStep = () => {
    if (currentStepIndex < lesson.steps.length - 1) {
      setCurrentStepIndex(prev => prev + 1);
    }
  };

  const handlePrevStep = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(prev => prev - 1);
    }
  };

  const handleCompleteLesson = () => {
    if (!allStepsChecked && !isReviewMode) {
      toast({
        title: 'Complete todos os passos',
        description: 'Marque todos os passos como concluídos antes de finalizar.',
        variant: 'destructive',
      });
      return;
    }
    
    // Em modo revisão, mostrar quiz desbloqueado como opção
    if (isReviewMode) {
      // Perguntar se quer refazer ou apenas revisar
      toast({
        title: 'Modo Revisão',
        description: 'Você já concluiu esta aula. Pode refazer o quiz ou voltar ao mapa.',
        variant: 'default',
      });
    }
    
    setShowAssessment(true);
  };

  const handleSubmitAssessment = async () => {
    if (isSaving) return;

    const correctAnswers = lesson.assessment.questions.filter(
      q => assessmentAnswers[q.id] === q.correctAnswer
    ).length;

    if (correctAnswers >= lesson.assessment.passingScore) {
      setIsSaving(true);
      
      try {
        // 1. Se for refazer quiz (review mode), salvar novamente
        // Caso contrário, primeira conclusão
        if (isReviewMode) {
          // Refazendo quiz - atualizar sem contar XP novamente
          setAssessmentSubmitted(true);
          toast({
            title: 'Excelente!',
            description: `Você acertou ${correctAnswers}/${lesson.assessment.questions.length} no refazer do quiz! 🎓`,
          });
        } else {
          // Primeira conclusão
          const success = await completeLesson(finalTrackId!, finalLessonId!, lesson.xpReward);
          
          if (success) {
            await updateStreak();
            setAssessmentSubmitted(true);
            setXpAmount(lesson.xpReward);
            setShowXpToast(true);
            setShowConfetti(true);
            playSound('lesson_complete');
            
            toast({
              title: 'Parabéns! 🎉',
              description: `Você acertou ${correctAnswers}/${lesson.assessment.questions.length} e ganhou ${lesson.xpReward} XP!`,
            });
          } else {
            toast({
              title: 'Erro ao salvar progresso',
              description: 'Ocorreu um erro ao salvar seu progresso. Tente novamente.',
              variant: 'destructive',
            });
          }
        }
      } catch (error) {
        console.error('Error saving lesson progress:', error);
        toast({
          title: 'Erro ao salvar progresso',
          description: 'Ocorreu um erro ao salvar seu progresso. Tente novamente.',
          variant: 'destructive',
        });
      } finally {
        setIsSaving(false);
      }
    } else {
      toast({
        title: 'Quase lá!',
        description: `Você acertou ${correctAnswers}/${lesson.assessment.questions.length}. Precisa de ${lesson.assessment.passingScore} para passar.`,
        variant: 'destructive',
      });
    }
  };

  const handleGoToNextLesson = () => {
    if (nextLesson) {
      // Navigate to next lesson
      navigate(ROUTES.LESSON(nextLesson.id));
      // Reset state
      setCurrentStepIndex(0);
      setCheckedSteps(new Set());
      setShowAssessment(false);
      setAssessmentAnswers({});
      setAssessmentSubmitted(false);
    } else {
      // All lessons completed - go back to map
      navigate(ROUTES.MAP);
      toast({
        title: 'Trilha Concluída! 🏆',
        description: 'Parabéns por completar todas as aulas desta trilha!',
      });
    }
  };

  const handleBackToMap = () => {
    navigate(ROUTES.MAP);
  };

  const handleBackToTrack = () => {
    navigate(ROUTES.TRACK(trackId!));
  };

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      
      {/* XP Toast */}
      <XpGainToast 
        show={showXpToast} 
        amount={xpAmount} 
        onComplete={() => setShowXpToast(false)}
        playSound={() => playSound('xp_gain')}
      />
      
      {/* Confetti Celebration */}
      <ConfettiCelebration 
        show={showConfetti} 
        message="Aula Concluída!"
        onComplete={() => setShowConfetti(false)}
      />
      
      {/* Assessment Modal */}
      <AnimatePresence>
        {showAssessment && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-card rounded-2xl shadow-vetforce-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6"
            >
              {!assessmentSubmitted ? (
                <>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold">Avaliação Rápida</h2>
                    <Button variant="ghost" size="icon" onClick={() => setShowAssessment(false)}>
                      <X className="w-5 h-5" />
                    </Button>
                  </div>

                  <div className="space-y-6">
                    {lesson.assessment.questions.map((q, qIndex) => (
                      <div key={q.id} className="space-y-3">
                        <p className="font-medium">{qIndex + 1}. {q.question}</p>
                        <div className="space-y-2">
                          {q.options.map((option, oIndex) => (
                            <label
                              key={oIndex}
                              className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors ${
                                assessmentAnswers[q.id] === oIndex
                                  ? 'bg-primary/10 border-2 border-primary'
                                  : 'bg-secondary/50 border-2 border-transparent hover:bg-secondary'
                              }`}
                            >
                              <input
                                type="radio"
                                name={q.id}
                                checked={assessmentAnswers[q.id] === oIndex}
                                onChange={() => setAssessmentAnswers(prev => ({ ...prev, [q.id]: oIndex }))}
                                className="sr-only"
                              />
                              <span className="text-sm">{option}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 flex justify-end gap-3">
                    <AnimatedButton variant="outline" onClick={() => setShowAssessment(false)}>
                      Voltar
                    </AnimatedButton>
                    {isReviewMode && (
                      <AnimatedButton 
                        variant="secondary"
                        onClick={() => setShowAssessment(false)}
                      >
                        Concluir Revisão
                      </AnimatedButton>
                    )}
                    <AnimatedButton 
                      onClick={handleSubmitAssessment}
                      disabled={Object.keys(assessmentAnswers).length < lesson.assessment.questions.length}
                    >
                      {isReviewMode ? 'Refazer Quiz' : 'Enviar Respostas'}
                    </AnimatedButton>
                  </div>
                </>
              ) : (
                <div className="text-center py-8">
                  <div className="w-20 h-20 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
                    <Trophy className="w-10 h-10 text-success" />
                  </div>
                  <h2 className="text-2xl font-bold mb-2">Aula Concluída!</h2>
                  <p className="text-muted-foreground mb-2">
                    Você ganhou <span className="font-bold text-accent">{lesson.xpReward} XP</span>
                  </p>
                  
                  {nextLesson ? (
                    <>
                      <p className="text-sm text-muted-foreground mb-6">
                        Próxima aula: {nextLesson.title}
                      </p>
                      <div className="flex justify-center gap-3">
                        <AnimatedButton variant="outline" onClick={handleBackToMap}>
                          Voltar ao Mapa
                        </AnimatedButton>
                        <AnimatedButton onClick={handleGoToNextLesson}>
                          Próxima Aula
                          <ChevronRight className="w-4 h-4 ml-2" />
                        </AnimatedButton>
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="text-sm text-muted-foreground mb-6">
                        Você completou todas as aulas desta trilha! 🎉
                      </p>
                      <AnimatedButton onClick={handleBackToMap}>
                        Ver Progresso no Mapa
                      </AnimatedButton>
                    </>
                  )}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="vetforce-container py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link to={ROUTES.TRACKS} className="hover:text-foreground transition-colors">
            Trilhas
          </Link>
          <span>/</span>
          <Link to={ROUTES.TRACK(trackId!)} className="hover:text-foreground transition-colors">
            Trilha {trackId}
          </Link>
          <span>/</span>
          <span className="text-foreground font-medium">{lesson.title}</span>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2">
            {/* Lesson header */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="vetforce-card mb-6"
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
                  Aula {lesson.order}
                </span>
                <span className="text-xs text-muted-foreground">{lesson.duration} min</span>
                <span className="text-xs text-accent">{lesson.xpReward} XP</span>
              </div>
              <h1 className="text-2xl font-bold text-foreground mb-2">{lesson.title}</h1>
              <p className="text-muted-foreground">{lesson.description}</p>
              
              {/* Progress */}
              <div className="mt-4">
                <div className="flex justify-between text-sm mb-1">
                  <span>Passo {currentStepIndex + 1} de {lesson.steps.length}</span>
                  <span>{progressPercent}%</span>
                </div>
                <AnimatedProgress value={progressPercent} className="h-2" />
              </div>
            </motion.div>

            {/* Current step */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="vetforce-card"
              >
                <h2 className="text-xl font-bold text-foreground mb-4">{currentStep.title}</h2>
                
                <div className="prose prose-neutral max-w-none mb-6">
                  <p className="text-foreground leading-relaxed">{currentStep.content}</p>
                </div>

                {/* Tip */}
                {currentStep.tip && (
                  <div className="flex items-start gap-3 p-4 rounded-xl bg-primary/5 border border-primary/20 mb-4">
                    <Lightbulb className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <p className="text-sm text-foreground">{currentStep.tip}</p>
                  </div>
                )}

                {/* Warning */}
                {currentStep.warning && (
                  <div className="flex items-start gap-3 p-4 rounded-xl bg-destructive/5 border border-destructive/20 mb-4">
                    <AlertTriangle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
                    <p className="text-sm text-foreground">{currentStep.warning}</p>
                  </div>
                )}

                {/* Step checkbox */}
                <div className="flex items-center gap-3 pt-4 border-t border-border">
                  <AnimatedCheckbox
                    id={currentStep.id}
                    checked={checkedSteps.has(currentStep.id)}
                    onCheckedChange={(checked) => handleStepCheck(currentStep.id, checked as boolean)}
                  />
                  <label htmlFor={currentStep.id} className="text-sm font-medium cursor-pointer">
                    Entendi e pratiquei este passo
                  </label>
                </div>

                {/* Navigation */}
                <div className="flex justify-between mt-6">
                  <AnimatedButton 
                    variant="outline" 
                    onClick={handlePrevStep}
                    disabled={currentStepIndex === 0}
                  >
                    <ChevronLeft className="w-4 h-4 mr-2" />
                    Anterior
                  </AnimatedButton>
                  
                  {currentStepIndex < lesson.steps.length - 1 ? (
                    <AnimatedButton onClick={handleNextStep}>
                      Próximo
                      <ChevronRight className="w-4 h-4 ml-2" />
                    </AnimatedButton>
                  ) : (
                    <AnimatedButton onClick={handleCompleteLesson} variant="hero">
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Concluir Aula
                    </AnimatedButton>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Steps checklist */}
            <div className="vetforce-card">
              <h3 className="font-bold text-foreground mb-4 flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                Passos da Aula
              </h3>
              <div className="space-y-2">
                {lesson.steps.map((step, index) => (
                  <button
                    key={step.id}
                    onClick={() => setCurrentStepIndex(index)}
                    className={`w-full flex items-center gap-3 p-2 rounded-lg text-left transition-colors ${
                      currentStepIndex === index ? 'bg-primary/10' : 'hover:bg-secondary'
                    }`}
                  >
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      checkedSteps.has(step.id) ? 'bg-success text-white' :
                      currentStepIndex === index ? 'bg-primary text-white' :
                      'bg-muted text-muted-foreground'
                    }`}>
                      {checkedSteps.has(step.id) ? <CheckCircle2 className="w-4 h-4" /> : index + 1}
                    </div>
                    <span className={`text-sm ${currentStepIndex === index ? 'font-medium' : ''}`}>
                      {step.title}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Common mistakes */}
            <div className="vetforce-card">
              <h3 className="font-bold text-foreground mb-3">⚠️ Erros Comuns</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {lesson.commonMistakes.map((mistake, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-destructive">•</span>
                    {mistake}
                  </li>
                ))}
              </ul>
            </div>

            {/* Quick fixes */}
            <div className="vetforce-card">
              <h3 className="font-bold text-foreground mb-3">✅ Correções Rápidas</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {lesson.quickFixes.map((fix, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-success">•</span>
                    {fix}
                  </li>
                ))}
              </ul>
            </div>

            {/* Guide tip */}
            <div className="vetforce-card bg-secondary/50">
              <div className="flex items-start gap-3">
                <img
                  src={guideImages[track.guide]}
                  alt={guide?.name}
                  className="w-10 h-10 rounded-full object-contain bg-background"
                />
                <div>
                  <p className="font-medium text-foreground">{guide?.name}</p>
                  <p className="text-sm text-muted-foreground">
                    "Lembre-se: prática consistente é melhor que sessões longas esporádicas."
                  </p>
                </div>
              </div>
            </div>

            {/* Back to map */}
            <Button variant="outline" className="w-full" onClick={handleBackToMap}>
              <ChevronLeft className="w-4 h-4 mr-2" />
              Voltar ao Mapa
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Lesson;
