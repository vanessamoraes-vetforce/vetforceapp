import { useState, forwardRef, useImperativeHandle } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from '@/hooks/use-toast';
import { Ticket, Loader2, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export interface PromoCodeInputRef {
  getCode: () => string;
  isCodeApplied: () => boolean;
}

interface PromoCodeInputProps {
  onApplied?: (code: string) => void;
}

export const PromoCodeInput = forwardRef<PromoCodeInputRef, PromoCodeInputProps>(
  ({ onApplied }, ref) => {
    const [code, setCode] = useState('');
    const [isApplied, setIsApplied] = useState(false);

    useImperativeHandle(ref, () => ({
      getCode: () => code.trim().toUpperCase(),
      isCodeApplied: () => isApplied,
    }));

    const handleMarkAsReady = () => {
      if (!code.trim()) {
        return;
      }
      setIsApplied(true);
      onApplied?.(code.trim().toUpperCase());
      toast({
        title: 'Cupom registrado! 🎫',
        description: 'O cupom será aplicado após criar sua conta.',
      });
    };

    return (
      <div className="space-y-3">
        <Label htmlFor="promo" className="text-sm flex items-center gap-2">
          <Ticket className="w-4 h-4" />
          Tem um cupom promocional?
        </Label>
        
        <AnimatePresence mode="wait">
          {isApplied ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-2 p-3 rounded-lg bg-success/10 text-success border border-success/20"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span className="text-sm font-medium">
                Cupom {code.toUpperCase()} será ativado!
              </span>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex gap-2"
            >
              <Input
                id="promo"
                placeholder="Ex: VETFORCE7"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                className="uppercase"
              />
              <Button
                type="button"
                variant="outline"
                onClick={handleMarkAsReady}
                disabled={!code.trim()}
              >
                Usar
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }
);

PromoCodeInput.displayName = 'PromoCodeInput';
