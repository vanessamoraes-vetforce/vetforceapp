import { NavigateFunction } from 'react-router-dom';
import { toast } from '@/hooks/use-toast';

export const navigateSafe = (
  navigate: NavigateFunction,
  path: string,
  fallbackPath: string = '/dashboard'
) => {
  try {
    navigate(path);
  } catch (error) {
    console.error('Navigation error:', error);
    toast({
      title: 'Erro de navegação',
      description: 'Não foi possível acessar esta página.',
      variant: 'destructive',
    });
    navigate(fallbackPath);
  }
};

export const ROUTES = {
  HOME: '/',
  MAP: '/', // Main map hub for logged-in users
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  COACH_IA: '/coach-ia',
  COACH: '/coach-ia', // Alias for backward compatibility
  TRACKS: '/tracks',
  TRACK: (trackId: string) => `/tracks/${trackId}`,
  LESSON: (lessonId: string) => `/lesson/${lessonId}`,
  LESSON_OLD: (trackId: string, lessonId: string) => `/tracks/${trackId}/lessons/${lessonId}`,
  ACHIEVEMENTS: '/achievements',
  RANKING: '/ranking',
  PROFILE: '/profile',
  SUPPORT: '/support',
  CERTIFICATES: '/certificates',
  ADMIN: '/admin',
  ADMIN_INBOX: '/admin/inbox',
  ADMIN_AFFILIATES: '/admin/affiliates',
  ADMIN_CERTIFICATES: '/admin/certificates',
  ADMIN_GOLIVE: '/admin/go-live',
} as const;
