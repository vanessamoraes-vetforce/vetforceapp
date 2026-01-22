-- Fix race condition in apply_promo_code function
-- Uses atomic UPDATE with limit check to prevent exceeding max_uses

CREATE OR REPLACE FUNCTION public.apply_promo_code(p_code text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_promo promo_codes%ROWTYPE;
  v_trial_ends TIMESTAMPTZ;
  v_user_id UUID;
  v_rows_updated INT;
BEGIN
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RETURN json_build_object('success', false, 'error', 'Usuário não autenticado');
  END IF;
  
  -- Buscar cupom with FOR UPDATE to lock the row
  SELECT * INTO v_promo FROM promo_codes
  WHERE UPPER(code) = UPPER(p_code) AND is_active = true
  FOR UPDATE;
  
  IF NOT FOUND THEN
    RETURN json_build_object('success', false, 'error', 'Cupom inválido ou expirado');
  END IF;
  
  -- Verificar expiração
  IF v_promo.expires_at IS NOT NULL AND v_promo.expires_at < now() THEN
    RETURN json_build_object('success', false, 'error', 'Este cupom expirou');
  END IF;
  
  -- Verificar se usuário já usou
  IF EXISTS (SELECT 1 FROM promo_code_uses WHERE promo_code_id = v_promo.id AND user_id = v_user_id) THEN
    RETURN json_build_object('success', false, 'error', 'Você já utilizou este cupom');
  END IF;
  
  -- Atomic increment with limit check - prevents race condition
  UPDATE promo_codes 
  SET current_uses = current_uses + 1 
  WHERE id = v_promo.id 
    AND (max_uses IS NULL OR current_uses < max_uses);
  
  GET DIAGNOSTICS v_rows_updated = ROW_COUNT;
  
  -- If no rows updated, the limit was exceeded
  IF v_rows_updated = 0 THEN
    RETURN json_build_object('success', false, 'error', 'Este cupom atingiu o limite de usos');
  END IF;
  
  -- Calcular fim do trial
  v_trial_ends := now() + (v_promo.trial_days || ' days')::interval;
  
  -- Registrar uso
  INSERT INTO promo_code_uses (promo_code_id, user_id, trial_ends_at)
  VALUES (v_promo.id, v_user_id, v_trial_ends);
  
  -- Atualizar perfil do usuário
  UPDATE profiles SET trial_ends_at = v_trial_ends WHERE user_id = v_user_id;
  
  RETURN json_build_object(
    'success', true, 
    'trial_days', v_promo.trial_days,
    'trial_ends_at', v_trial_ends,
    'message', 'Cupom aplicado com sucesso! Você tem ' || v_promo.trial_days || ' dias de acesso gratuito.'
  );
END;
$function$;