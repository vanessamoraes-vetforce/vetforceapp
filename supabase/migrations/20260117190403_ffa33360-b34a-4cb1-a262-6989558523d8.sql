-- VetForce Academy - Complete Database Schema

-- 1. Create app_role enum for user roles
CREATE TYPE public.app_role AS ENUM ('user', 'affiliate', 'moderator', 'admin', 'owner');

-- 2. Create plan_type enum
CREATE TYPE public.plan_type AS ENUM ('free', 'essencial', 'premium', 'master');

-- 3. Create profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  email TEXT,
  display_name TEXT,
  avatar_url TEXT,
  plan plan_type NOT NULL DEFAULT 'free',
  total_xp INTEGER NOT NULL DEFAULT 0,
  weekly_xp INTEGER NOT NULL DEFAULT 0,
  streak_days INTEGER NOT NULL DEFAULT 0,
  last_activity_date DATE,
  level INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 4. Create user_roles table (separate from profiles for security)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL DEFAULT 'user',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

-- 5. Create contact_threads table
CREATE TABLE public.contact_threads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  subject TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'pending', 'closed')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 6. Create contact_messages table
CREATE TABLE public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id UUID REFERENCES public.contact_threads(id) ON DELETE CASCADE NOT NULL,
  sender_role TEXT NOT NULL CHECK (sender_role IN ('user', 'admin')),
  sender_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  message TEXT NOT NULL,
  read_by_user BOOLEAN NOT NULL DEFAULT false,
  read_by_admin BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 7. Create affiliate_applications table
CREATE TABLE public.affiliate_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  applicant_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  city_state TEXT NOT NULL,
  experience TEXT,
  certifications TEXT,
  instagram TEXT,
  whatsapp TEXT,
  status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'approved', 'rejected')),
  admin_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 8. Create user_track_progress table
CREATE TABLE public.user_track_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  track_id TEXT NOT NULL,
  started_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  completed_at TIMESTAMP WITH TIME ZONE,
  percent_complete INTEGER NOT NULL DEFAULT 0 CHECK (percent_complete >= 0 AND percent_complete <= 100),
  last_lesson_id TEXT,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (user_id, track_id)
);

-- 9. Create user_lesson_progress table
CREATE TABLE public.user_lesson_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  lesson_id TEXT NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT false,
  completed_at TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (user_id, lesson_id)
);

-- 10. Create user_step_progress table
CREATE TABLE public.user_step_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  lesson_id TEXT NOT NULL,
  step_id TEXT NOT NULL,
  checked BOOLEAN NOT NULL DEFAULT false,
  checked_at TIMESTAMP WITH TIME ZONE,
  UNIQUE (user_id, lesson_id, step_id)
);

-- 11. Create achievements_catalog table
CREATE TABLE public.achievements_catalog (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  tier TEXT NOT NULL CHECK (tier IN ('bronze', 'silver', 'gold', 'master')),
  image_key TEXT,
  share_text_template TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 12. Create user_achievements table
CREATE TABLE public.user_achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  achievement_id UUID REFERENCES public.achievements_catalog(id) ON DELETE CASCADE NOT NULL,
  earned_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (user_id, achievement_id)
);

-- 13. Create dog_profiles table
CREATE TABLE public.dog_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  breed TEXT,
  birth_date DATE,
  avatar_url TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 14. Create dog_achievements table
CREATE TABLE public.dog_achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dog_id UUID REFERENCES public.dog_profiles(id) ON DELETE CASCADE NOT NULL,
  achievement_id UUID REFERENCES public.achievements_catalog(id) ON DELETE CASCADE NOT NULL,
  earned_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (dog_id, achievement_id)
);

-- 15. Create user_certificates table
CREATE TABLE public.user_certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  certificate_type TEXT NOT NULL CHECK (certificate_type IN ('essencial', 'premium', 'master')),
  certificate_code TEXT NOT NULL UNIQUE,
  issued_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (user_id, certificate_type)
);

-- 16. Create coach_messages table for AI coach history
CREATE TABLE public.coach_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 17. Create coach_usage table to track daily usage
CREATE TABLE public.coach_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  usage_date DATE NOT NULL DEFAULT CURRENT_DATE,
  questions_count INTEGER NOT NULL DEFAULT 0,
  UNIQUE (user_id, usage_date)
);

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_track_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_step_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements_catalog ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dog_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dog_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coach_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coach_usage ENABLE ROW LEVEL SECURITY;

-- Create security definer function for role checking
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Create function to check if user is admin or owner
CREATE OR REPLACE FUNCTION public.is_admin_or_owner(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role IN ('admin', 'owner')
  )
$$;

-- RLS Policies for profiles
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins can view all profiles" ON public.profiles
  FOR SELECT USING (public.is_admin_or_owner(auth.uid()));

-- RLS Policies for user_roles
CREATE POLICY "Users can view own roles" ON public.user_roles
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins can manage all roles" ON public.user_roles
  FOR ALL USING (public.is_admin_or_owner(auth.uid()));

-- RLS Policies for contact_threads
CREATE POLICY "Users can view own threads" ON public.contact_threads
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create own threads" ON public.contact_threads
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own threads" ON public.contact_threads
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all threads" ON public.contact_threads
  FOR SELECT USING (public.is_admin_or_owner(auth.uid()));
CREATE POLICY "Admins can update all threads" ON public.contact_threads
  FOR UPDATE USING (public.is_admin_or_owner(auth.uid()));

-- RLS Policies for contact_messages
CREATE POLICY "Users can view messages in own threads" ON public.contact_messages
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.contact_threads
      WHERE id = thread_id AND user_id = auth.uid()
    )
  );
CREATE POLICY "Users can create messages in own threads" ON public.contact_messages
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.contact_threads
      WHERE id = thread_id AND user_id = auth.uid()
    ) AND sender_role = 'user'
  );
CREATE POLICY "Admins can view all messages" ON public.contact_messages
  FOR SELECT USING (public.is_admin_or_owner(auth.uid()));
CREATE POLICY "Admins can create messages" ON public.contact_messages
  FOR INSERT WITH CHECK (public.is_admin_or_owner(auth.uid()));
CREATE POLICY "Admins can update messages" ON public.contact_messages
  FOR UPDATE USING (public.is_admin_or_owner(auth.uid()));

-- RLS Policies for affiliate_applications
CREATE POLICY "Users can view own applications" ON public.affiliate_applications
  FOR SELECT USING (auth.uid() = applicant_user_id);
CREATE POLICY "Users can create own applications" ON public.affiliate_applications
  FOR INSERT WITH CHECK (auth.uid() = applicant_user_id);
CREATE POLICY "Admins can manage all applications" ON public.affiliate_applications
  FOR ALL USING (public.is_admin_or_owner(auth.uid()));

-- RLS Policies for progress tables
CREATE POLICY "Users can manage own track progress" ON public.user_track_progress
  FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own lesson progress" ON public.user_lesson_progress
  FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own step progress" ON public.user_step_progress
  FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all progress" ON public.user_track_progress
  FOR SELECT USING (public.is_admin_or_owner(auth.uid()));

-- RLS Policies for achievements
CREATE POLICY "Anyone can view achievements catalog" ON public.achievements_catalog
  FOR SELECT USING (true);
CREATE POLICY "Admins can manage achievements catalog" ON public.achievements_catalog
  FOR ALL USING (public.is_admin_or_owner(auth.uid()));
CREATE POLICY "Users can view own achievements" ON public.user_achievements
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can earn achievements" ON public.user_achievements
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins can manage user achievements" ON public.user_achievements
  FOR ALL USING (public.is_admin_or_owner(auth.uid()));

-- RLS Policies for dog profiles
CREATE POLICY "Users can manage own dog profiles" ON public.dog_profiles
  FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can view own dog achievements" ON public.dog_achievements
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.dog_profiles
      WHERE id = dog_id AND user_id = auth.uid()
    )
  );
CREATE POLICY "Users can add dog achievements" ON public.dog_achievements
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.dog_profiles
      WHERE id = dog_id AND user_id = auth.uid()
    )
  );

-- RLS Policies for certificates
CREATE POLICY "Users can view own certificates" ON public.user_certificates
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins can manage certificates" ON public.user_certificates
  FOR ALL USING (public.is_admin_or_owner(auth.uid()));

-- RLS Policies for coach
CREATE POLICY "Users can manage own coach messages" ON public.coach_messages
  FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own coach usage" ON public.coach_usage
  FOR ALL USING (auth.uid() = user_id);

-- Function to create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, email, display_name)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)));
  
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'user');
  
  -- Check if user is owner
  IF NEW.email IN ('vanessacdemoraes@gmail.com', 'admin@vetforce.com') THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'owner')
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Trigger for new user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Add updated_at triggers
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_contact_threads_updated_at BEFORE UPDATE ON public.contact_threads
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_affiliate_applications_updated_at BEFORE UPDATE ON public.affiliate_applications
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_user_track_progress_updated_at BEFORE UPDATE ON public.user_track_progress
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_user_lesson_progress_updated_at BEFORE UPDATE ON public.user_lesson_progress
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_dog_profiles_updated_at BEFORE UPDATE ON public.dog_profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default achievements
INSERT INTO public.achievements_catalog (code, name, description, tier, share_text_template) VALUES
  ('track_a_complete', 'Fundamentos Concluídos', 'Completou a Trilha A - Fundamentos da Cinotecnia', 'bronze', 'Completei a Trilha de Fundamentos na VetForce Academy! 🐕'),
  ('track_b_complete', 'Comunicador Canino', 'Completou a Trilha B - Leitura Corporal', 'bronze', 'Aprendi a ler a linguagem corporal dos cães! 🐾'),
  ('track_c_complete', 'Obediência Base', 'Completou a Trilha C - Comandos Essenciais', 'silver', 'Dominei os comandos essenciais de cinotecnia! 🏆'),
  ('track_d_complete', 'Mestre do Passeio', 'Completou a Trilha D - Guia e Caminhada', 'silver', 'Passeios tranquilos desbloqueados! 🚶‍♂️🐕'),
  ('track_e_complete', 'Especialista em Filhotes', 'Completou a Trilha E - Filhotes', 'silver', 'Pronto para criar filhotes incríveis! 🐶'),
  ('track_f_complete', 'Solucionador de Problemas', 'Completou a Trilha F - Problemas Comuns', 'gold', 'Aprendi a resolver os problemas comportamentais mais comuns! 💪'),
  ('track_g_complete', 'Condutor VetForce', 'Completou a Trilha G - Formação do Condutor', 'master', 'Sou um Condutor VetForce certificado! 🎓'),
  ('streak_7', 'Uma Semana de Fogo', 'Manteve sequência de 7 dias', 'bronze', '7 dias treinando sem parar! 🔥'),
  ('streak_30', 'Mês de Dedicação', 'Manteve sequência de 30 dias', 'silver', '30 dias de dedicação! 🏆'),
  ('streak_100', 'Comprometimento Elite', 'Manteve sequência de 100 dias', 'gold', '100 dias de evolução constante! 🌟'),
  ('first_lesson', 'Primeiro Passo', 'Completou a primeira aula', 'bronze', 'Dei meu primeiro passo na VetForce Academy! 🐕'),
  ('xp_1000', 'Mil XP', 'Acumulou 1000 pontos de experiência', 'bronze', 'Alcancei 1000 XP na VetForce! ⚡'),
  ('xp_5000', '5K XP', 'Acumulou 5000 pontos de experiência', 'silver', 'Mais de 5000 XP acumulados! 🚀'),
  ('xp_10000', '10K XP', 'Acumulou 10000 pontos de experiência', 'gold', 'Ultrapassei 10000 XP! 🏅'),
  ('cert_essencial', 'Certificação Essencial', 'Obteve a certificação Essencial', 'bronze', 'Certificado em Educação Canina Base! 📜'),
  ('cert_premium', 'Certificação Premium', 'Obteve a certificação Premium', 'silver', 'Sou um Condutor Consciente certificado! 🎖️'),
  ('cert_master', 'Certificação Master', 'Obteve a certificação máxima VetForce', 'master', 'Alcancei a certificação máxima: Cinotecnia VetForce Elite! 👑');

-- Enable realtime for contact messages
ALTER PUBLICATION supabase_realtime ADD TABLE public.contact_messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.contact_threads;