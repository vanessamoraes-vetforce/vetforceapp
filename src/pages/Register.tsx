import { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Flame, Mail, Lock, User, Eye, EyeOff, CheckCircle2, Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";
import { AvatarSelector } from "@/components/AvatarSelector";
import { PromoCodeInput, PromoCodeInputRef } from "@/components/PromoCodeInput";
import { AvatarKey } from "@/constants/avatars";
import { supabase } from "@/integrations/supabase/client";

const Register = () => {
  const navigate = useNavigate();
  const { signUp } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState<AvatarKey>("labrador");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pendingPromoCode, setPendingPromoCode] = useState<string | null>(null);
  const promoCodeRef = useRef<PromoCodeInputRef>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name || !email || !password) {
      toast({
        title: "Campos obrigatórios",
        description: "Preencha todos os campos.",
        variant: "destructive",
      });
      return;
    }

    if (password.length < 6) {
      toast({
        title: "Senha muito curta",
        description: "A senha deve ter pelo menos 6 caracteres.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    
    // Get promo code before signup
    const promoCode = promoCodeRef.current?.getCode() || pendingPromoCode;
    
    const { error } = await signUp(email, password, name);
    
    if (error) {
      setIsSubmitting(false);
      toast({
        title: "Erro ao criar conta",
        description: error.message,
        variant: "destructive",
      });
      return;
    }
    
    // Wait a bit for the user to be created
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Get user and update avatar
    const { data: { user } } = await supabase.auth.getUser();
    
    if (user) {
      // Update avatar
      await supabase
        .from('profiles')
        .update({ avatar_key: selectedAvatar })
        .eq('user_id', user.id);
      
      // Apply promo code if provided
      if (promoCode) {
        try {
          const { data, error: promoError } = await supabase.rpc('apply_promo_code', { 
            p_code: promoCode 
          });
          
          if (!promoError && data) {
            const result = data as { success: boolean; message?: string; trial_days?: number };
            if (result.success) {
              toast({
                title: 'Cupom aplicado! 🎉',
                description: `Você ganhou ${result.trial_days || 7} dias de acesso gratuito!`,
              });
            }
          }
        } catch (err) {
          console.log('Promo code error:', err);
        }
      }
    }
    
    setIsSubmitting(false);
    toast({
      title: "Conta criada! 🎉",
      description: "Bem-vindo à VetForce Academy!",
    });
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen bg-gradient-hero flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Logo */}
        <Link to="/" className="flex items-center justify-center gap-2 mb-8">
          <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center">
            <Flame className="w-7 h-7 text-white" />
          </div>
          <span className="font-bold text-2xl text-foreground">VetForce</span>
        </Link>

        {/* Card */}
        <div className="vetforce-card">
          <h1 className="text-2xl font-bold text-center text-foreground mb-2">
            Crie sua conta grátis
          </h1>
          <p className="text-center text-muted-foreground mb-6">
            Comece sua jornada na cinotecnia
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome completo</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input 
                  id="name" 
                  placeholder="Seu nome" 
                  className="pl-10"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="seu@email.com" 
                  className="pl-10"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className="pl-10 pr-10"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isSubmitting}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Avatar Selector */}
            <div className="space-y-2">
              <Label>Escolha seu avatar</Label>
              <AvatarSelector 
                selectedAvatar={selectedAvatar} 
                onSelect={setSelectedAvatar} 
              />
            </div>

            {/* Promo Code */}
            <PromoCodeInput 
              ref={promoCodeRef}
              onApplied={setPendingPromoCode}
            />

            <div className="space-y-2 text-xs text-muted-foreground">
              {["Trilha introdutória grátis", "Coach IA (3 perguntas/dia)", "Sem cartão de crédito"].map((item) => (
                <div key={item} className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-success" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <Button 
              type="submit"
              variant="hero" 
              size="lg" 
              className="w-full"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Criando conta...
                </>
              ) : (
                "Criar Conta Grátis"
              )}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Já tem conta?{" "}
            <Link to="/login" className="text-primary font-medium hover:underline">
              Entrar
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
