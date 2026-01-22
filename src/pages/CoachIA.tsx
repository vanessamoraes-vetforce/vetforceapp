import { useState } from "react";
import { motion } from "framer-motion";
import { AppHeader } from "@/components/layout/AppHeader";
import { AnimatedButton } from "@/components/ui/animated-button";
import { MessageCircle, Send, ChevronRight, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'coach';
  timestamp: Date;
}

const QUICK_SUGGESTIONS = [
  "Meu cão puxa muito na guia",
  "Como treinar \"senta\"?",
  "Por que meu cão late demais?",
  "Qual é a melhor recompensa?",
];

const CoachIA = () => {
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Oi! Eu sou o Coach VetForce 🐾\nMe diga o que está acontecendo com seu cão.',
      sender: 'coach',
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      text: text.trim(),
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    // Simulate coach response
    setTimeout(() => {
      const coachMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: getMockCoachResponse(text),
        sender: 'coach',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, coachMessage]);
      setIsLoading(false);
    }, 1000);
  };

  const getMockCoachResponse = (userInput: string): string => {
    const input = userInput.toLowerCase();

    if (input.includes('puxa') || input.includes('guia')) {
      return `Isso é muito comum! O ideal é:

1. **Não andar quando ele puxa** - Pare e espere ficar calmo
2. **Recompense a calma** - Quando ficar relaxado, pode seguir
3. **Use linguagem corporal** - Corpo reto, não puxe de volta
4. **Treine em casa primeiro** - Comece em espaço pequeno

Qual desses pontos você gostaria de explorar mais?`;
    }

    if (input.includes('treinar') || input.includes('senta')) {
      return `Ótimo! "Senta" é o comando perfeito para começar.

**Passo a passo:**
1. Pegue um petisco perto do nariz dele
2. Mova para cima e para trás lentamente
3. Quando senta, fale "Senta!" e dê a recompensa
4. Repita 5-10 vezes por dia (sessões curtas)

**Dica importante:** Nunca empurre para sair. Deixe ele descobrir sozinho!

Quanto tempo você tem para treinar por dia?`;
    }

    if (input.includes('late') || input.includes('latido')) {
      return `Latir é comunicação do cão. Precisamos entender o porquê:

**Tipos comuns:**
- **Excitação** → Canalizar em brinquedos
- **Demanda** → Ignorar, só dar atenção quando calmo
- **Proteção** → Treinar com pessoas diferentes
- **Tédio** → Mais estimulação mental e física

Qual é o contexto quando ele late? (Quando você chega? Com desconhecidos? Sozinho?)`;
    }

    if (input.includes('recompensa') || input.includes('prêmio')) {
      return `Excelente pergunta! A recompensa certa é 80% do sucesso.

**Melhores recompensas:**
✅ Petiscos pequenos (bolinha de frango cozido)
✅ Brinquedo favorito (10 segundos só)
✅ Carinho e voz entusiasmada
✅ Liberdade para brincar

**Dica:** Alterne para não ficar previsível. Uma semana comida, outra brinquedo.

Seu cão tem alguma preferência especial?`;
    }

    // Generic response
    return `Que pergunta interessante! 🐾

Para me ajudar a dar uma resposta mais precisa, você pode me contar:
- Quantos anos tem seu cão?
- Qual é a raça (ou mistura)?
- Há quanto tempo está com ele?

Assim consigo dar dicas ainda mais personalizadas!`;
  };

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />

      <main className="vetforce-container py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Coach VetForce</h1>
              <p className="text-muted-foreground">Dúvidas sobre treino? Estou aqui para ajudar!</p>
            </div>
          </div>
        </motion.div>

        {/* Chat container */}
        <div className="grid lg:grid-cols-3 gap-6 h-[600px]">
          {/* Chat window */}
          <div className="lg:col-span-2 flex flex-col bg-secondary/50 rounded-2xl border border-border overflow-hidden">
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-xs rounded-xl px-4 py-3 ${
                      message.sender === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-background text-foreground'
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{message.text}</p>
                    <p className="text-xs opacity-60 mt-1">
                      {message.timestamp.toLocaleTimeString('pt-BR', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </motion.div>
              ))}
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex gap-2"
                >
                  <span className="inline-block w-2 h-2 rounded-full bg-muted-foreground animate-bounce"></span>
                  <span className="inline-block w-2 h-2 rounded-full bg-muted-foreground animate-bounce delay-100"></span>
                  <span className="inline-block w-2 h-2 rounded-full bg-muted-foreground animate-bounce delay-200"></span>
                </motion.div>
              )}
            </div>

            {/* Input area */}
            <div className="border-t border-border p-4 bg-background">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Digite sua pergunta..."
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && !isLoading) {
                      handleSendMessage(inputValue);
                    }
                  }}
                  disabled={isLoading}
                  className="flex-1 px-4 py-2 rounded-lg bg-secondary border border-border text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary disabled:opacity-50"
                />
                <AnimatedButton
                  size="sm"
                  onClick={() => handleSendMessage(inputValue)}
                  disabled={!inputValue.trim() || isLoading}
                  className="gap-2"
                >
                  <Send className="w-4 h-4" />
                </AnimatedButton>
              </div>
            </div>
          </div>

          {/* Sidebar - Quick suggestions */}
          <div className="flex flex-col gap-4">
            <div className="bg-primary/5 rounded-2xl p-6 border border-primary/20">
              <h3 className="font-bold text-foreground mb-4">Perguntas Rápidas</h3>
              <div className="space-y-2">
                {QUICK_SUGGESTIONS.map((suggestion, index) => (
                  <motion.button
                    key={index}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    onClick={() => handleSendMessage(suggestion)}
                    disabled={isLoading}
                    className="w-full text-left p-3 rounded-lg bg-background hover:bg-secondary transition-colors text-sm text-foreground font-medium group disabled:opacity-50"
                  >
                    <div className="flex items-center justify-between">
                      <span>{suggestion}</span>
                      <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Info box */}
            <div className="bg-accent/5 rounded-2xl p-6 border border-accent/20">
              <div className="flex gap-2 mb-3">
                <MessageCircle className="w-5 h-5 text-accent shrink-0" />
              </div>
              <p className="text-sm text-muted-foreground">
                O Coach VetForce usa IA para ajudar com dúvidas comuns sobre adestramento com reforço positivo.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CoachIA;
