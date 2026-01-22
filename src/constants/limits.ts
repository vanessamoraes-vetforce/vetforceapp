// VetForce Academy - Single Source of Truth para Limites
// NUNCA hardcode valores em componentes - sempre use estas constantes

import { PlanType } from './pricing';

export interface PlanLimits {
  coachQuestionsPerDay: number;
  tracksAccess: string[];
  canAccessRanking: boolean;
  canAccessCertifications: boolean;
  canAccessAchievements: boolean;
  canAccessDogProfile: boolean;
  maxDogsProfile: number;
  xpMultiplier: number;
  prioritySupport: boolean;
}

export const PLAN_LIMITS: Record<PlanType, PlanLimits> = {
  free: {
    coachQuestionsPerDay: 3,
    tracksAccess: ['A'], // Apenas trilha A (parcial)
    canAccessRanking: false,
    canAccessCertifications: false,
    canAccessAchievements: false,
    canAccessDogProfile: false,
    maxDogsProfile: 0,
    xpMultiplier: 0, // Não acumula XP
    prioritySupport: false,
  },
  essencial: {
    coachQuestionsPerDay: 10,
    tracksAccess: ['A', 'B', 'C'],
    canAccessRanking: true,
    canAccessCertifications: true,
    canAccessAchievements: true,
    canAccessDogProfile: false,
    maxDogsProfile: 0,
    xpMultiplier: 1,
    prioritySupport: false,
  },
  premium: {
    coachQuestionsPerDay: -1, // Ilimitado
    tracksAccess: ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
    canAccessRanking: true,
    canAccessCertifications: true,
    canAccessAchievements: true,
    canAccessDogProfile: true,
    maxDogsProfile: 3,
    xpMultiplier: 1.5,
    prioritySupport: false,
  },
  master: {
    coachQuestionsPerDay: -1, // Ilimitado
    tracksAccess: ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
    canAccessRanking: true,
    canAccessCertifications: true,
    canAccessAchievements: true,
    canAccessDogProfile: true,
    maxDogsProfile: 10,
    xpMultiplier: 2,
    prioritySupport: true,
  },
};

export const getLimits = (planId: PlanType): PlanLimits => PLAN_LIMITS[planId];

// Gamification limits
export const XP_VALUES = {
  lessonCompleted: 50,
  reviewCompleted: 25,
  streakDaily: 10,
  assessmentPassed: 100,
  trackCompleted: 500,
  certificationEarned: 1000,
} as const;

export const STREAK_BONUSES = {
  3: 1.1,  // 10% bonus
  7: 1.25, // 25% bonus
  14: 1.5, // 50% bonus
  30: 2.0, // 100% bonus
} as const;

export const LEVELS = [
  { level: 1, minXP: 0, title: 'Iniciante' },
  { level: 2, minXP: 200, title: 'Aprendiz' },
  { level: 3, minXP: 500, title: 'Praticante' },
  { level: 4, minXP: 1000, title: 'Dedicado' },
  { level: 5, minXP: 2000, title: 'Experiente' },
  { level: 6, minXP: 4000, title: 'Avançado' },
  { level: 7, minXP: 7000, title: 'Expert' },
  { level: 8, minXP: 11000, title: 'Mestre' },
  { level: 9, minXP: 16000, title: 'Especialista' },
  { level: 10, minXP: 25000, title: 'Condutor VetForce' },
] as const;

export const getLevelFromXP = (xp: number) => {
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (xp >= LEVELS[i].minXP) {
      return LEVELS[i];
    }
  }
  return LEVELS[0];
};

export const getNextLevel = (currentLevel: number) => {
  const nextIndex = LEVELS.findIndex(l => l.level === currentLevel) + 1;
  return nextIndex < LEVELS.length ? LEVELS[nextIndex] : null;
};
