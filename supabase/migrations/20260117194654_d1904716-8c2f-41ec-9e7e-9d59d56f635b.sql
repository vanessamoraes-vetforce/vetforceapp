-- Criar tabela de cupons
CREATE TABLE public.promo_codes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  description TEXT,
  trial_days INTEGER NOT NULL DEFAULT 7,
  max_uses INTEGER DEFAULT NULL,
  current_uses INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  expires_at TIMESTAMPTZ DEFAULT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by UUID REFERENCES auth.users(id)
);

-- Criar tabela de usos de cupons
CREATE TABLE public.promo_code_uses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  promo_code_id UUID NOT NULL REFERENCES public.promo_codes(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  used_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  trial_ends_at TIMESTAMPTZ NOT NULL,
  UNIQUE (promo_code_id, user_id)
);

-- Adicionar coluna avatar_url na tabela profiles se não existir
-- E adicionar trial_ends_at para controlar período de teste
ALTER TABLE public.profiles 
  ADD COLUMN IF NOT EXISTS avatar_key TEXT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS trial_ends_at TIMESTAMPTZ DEFAULT NULL;

-- Enable RLS
ALTER TABLE public.promo_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promo_code_uses ENABLE ROW LEVEL SECURITY;

-- Políticas para promo_codes (apenas admins podem gerenciar)
CREATE POLICY "Admins can manage promo codes"
ON public.promo_codes
FOR ALL
TO authenticated
USING (public.is_admin_or_owner(auth.uid()))
WITH CHECK (public.is_admin_or_owner(auth.uid()));

-- Permitir que qualquer usuário autenticado veja cupons ativos (para validar)
CREATE POLICY "Users can view active promo codes"
ON public.promo_codes
FOR SELECT
TO authenticated
USING (is_active = true);

-- Políticas para promo_code_uses
CREATE POLICY "Users can view their own promo uses"
ON public.promo_code_uses
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Users can use promo codes"
ON public.promo_code_uses
FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins can view all promo uses"
ON public.promo_code_uses
FOR SELECT
TO authenticated
USING (public.is_admin_or_owner(auth.uid()));

-- Função para validar e aplicar cupom
CREATE OR REPLACE FUNCTION public.apply_promo_code(p_code TEXT)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_promo promo_codes%ROWTYPE;
  v_trial_ends TIMESTAMPTZ;
  v_user_id UUID;
BEGIN
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RETURN json_build_object('success', false, 'error', 'Usuário não autenticado');
  END IF;
  
  -- Buscar cupom
  SELECT * INTO v_promo FROM promo_codes
  WHERE UPPER(code) = UPPER(p_code) AND is_active = true;
  
  IF NOT FOUND THEN
    RETURN json_build_object('success', false, 'error', 'Cupom inválido ou expirado');
  END IF;
  
  -- Verificar expiração
  IF v_promo.expires_at IS NOT NULL AND v_promo.expires_at < now() THEN
    RETURN json_build_object('success', false, 'error', 'Este cupom expirou');
  END IF;
  
  -- Verificar limite de usos
  IF v_promo.max_uses IS NOT NULL AND v_promo.current_uses >= v_promo.max_uses THEN
    RETURN json_build_object('success', false, 'error', 'Este cupom atingiu o limite de usos');
  END IF;
  
  -- Verificar se usuário já usou
  IF EXISTS (SELECT 1 FROM promo_code_uses WHERE promo_code_id = v_promo.id AND user_id = v_user_id) THEN
    RETURN json_build_object('success', false, 'error', 'Você já utilizou este cupom');
  END IF;
  
  -- Calcular fim do trial
  v_trial_ends := now() + (v_promo.trial_days || ' days')::interval;
  
  -- Registrar uso
  INSERT INTO promo_code_uses (promo_code_id, user_id, trial_ends_at)
  VALUES (v_promo.id, v_user_id, v_trial_ends);
  
  -- Incrementar contador
  UPDATE promo_codes SET current_uses = current_uses + 1 WHERE id = v_promo.id;
  
  -- Atualizar perfil do usuário
  UPDATE profiles SET trial_ends_at = v_trial_ends WHERE user_id = v_user_id;
  
  RETURN json_build_object(
    'success', true, 
    'trial_days', v_promo.trial_days,
    'trial_ends_at', v_trial_ends,
    'message', 'Cupom aplicado com sucesso! Você tem ' || v_promo.trial_days || ' dias de acesso gratuito.'
  );
END;
$$;

-- Inserir cupom padrão VETFORCE7
INSERT INTO promo_codes (code, description, trial_days, is_active)
VALUES ('VETFORCE7', 'Cupom de lançamento - 7 dias grátis', 7, true)
ON CONFLICT (code) DO NOTHING;