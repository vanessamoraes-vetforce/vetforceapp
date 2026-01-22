-- Fix anonymous access vulnerabilities by requiring authentication for all sensitive tables

-- 1. Fix profiles table - Update SELECT policies to require authentication
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;

CREATE POLICY "Users can view own profile"
ON public.profiles
FOR SELECT
USING (
  auth.uid() IS NOT NULL AND auth.uid() = user_id
);

CREATE POLICY "Admins can view all profiles"
ON public.profiles
FOR SELECT
USING (
  auth.uid() IS NOT NULL AND public.is_admin_or_owner(auth.uid())
);

-- 2. Fix affiliate_applications table - Update policies to require authentication
DROP POLICY IF EXISTS "Users can view own applications" ON public.affiliate_applications;
DROP POLICY IF EXISTS "Admins can manage all applications" ON public.affiliate_applications;

CREATE POLICY "Users can view own applications"
ON public.affiliate_applications
FOR SELECT
USING (
  auth.uid() IS NOT NULL AND auth.uid() = applicant_user_id
);

CREATE POLICY "Admins can manage all applications"
ON public.affiliate_applications
FOR ALL
USING (
  auth.uid() IS NOT NULL AND public.is_admin_or_owner(auth.uid())
);

-- 3. Fix user_roles table - Update policies to require authentication
DROP POLICY IF EXISTS "Users can view own roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can manage all roles" ON public.user_roles;

CREATE POLICY "Users can view own roles"
ON public.user_roles
FOR SELECT
USING (
  auth.uid() IS NOT NULL AND auth.uid() = user_id
);

CREATE POLICY "Admins can manage all roles"
ON public.user_roles
FOR ALL
USING (
  auth.uid() IS NOT NULL AND public.is_admin_or_owner(auth.uid())
);

-- 4. Fix user_certificates table - Update policies to require authentication
DROP POLICY IF EXISTS "Users can view own certificates" ON public.user_certificates;
DROP POLICY IF EXISTS "Admins can manage certificates" ON public.user_certificates;

CREATE POLICY "Users can view own certificates"
ON public.user_certificates
FOR SELECT
USING (
  auth.uid() IS NOT NULL AND auth.uid() = user_id
);

CREATE POLICY "Admins can manage certificates"
ON public.user_certificates
FOR ALL
USING (
  auth.uid() IS NOT NULL AND public.is_admin_or_owner(auth.uid())
);