// VetForce Academy - Single Source of Truth para Roles
// NUNCA hardcode valores em componentes - sempre use estas constantes

export type UserRole = 'user' | 'affiliate' | 'moderator' | 'admin' | 'owner';

export interface RolePermissions {
  canAccessAdmin: boolean;
  canViewAsUser: boolean;
  canManageUsers: boolean;
  canManageContent: boolean;
  canManageCertifications: boolean;
  canApproveAffiliates: boolean;
  canViewMetrics: boolean;
  canEditInstitutional: boolean;
  canToggleFeatures: boolean;
  bypassPlanLimits: boolean;
}

export const ROLE_PERMISSIONS: Record<UserRole, RolePermissions> = {
  user: {
    canAccessAdmin: false,
    canViewAsUser: false,
    canManageUsers: false,
    canManageContent: false,
    canManageCertifications: false,
    canApproveAffiliates: false,
    canViewMetrics: false,
    canEditInstitutional: false,
    canToggleFeatures: false,
    bypassPlanLimits: false,
  },
  affiliate: {
    canAccessAdmin: false,
    canViewAsUser: false,
    canManageUsers: false,
    canManageContent: false,
    canManageCertifications: false,
    canApproveAffiliates: false,
    canViewMetrics: false,
    canEditInstitutional: false,
    canToggleFeatures: false,
    bypassPlanLimits: false,
  },
  moderator: {
    canAccessAdmin: true,
    canViewAsUser: true,
    canManageUsers: false,
    canManageContent: true,
    canManageCertifications: false,
    canApproveAffiliates: false,
    canViewMetrics: true,
    canEditInstitutional: false,
    canToggleFeatures: false,
    bypassPlanLimits: false,
  },
  admin: {
    canAccessAdmin: true,
    canViewAsUser: true,
    canManageUsers: true,
    canManageContent: true,
    canManageCertifications: true,
    canApproveAffiliates: true,
    canViewMetrics: true,
    canEditInstitutional: true,
    canToggleFeatures: true,
    bypassPlanLimits: true,
  },
  owner: {
    canAccessAdmin: true,
    canViewAsUser: true,
    canManageUsers: true,
    canManageContent: true,
    canManageCertifications: true,
    canApproveAffiliates: true,
    canViewMetrics: true,
    canEditInstitutional: true,
    canToggleFeatures: true,
    bypassPlanLimits: true,
  },
};

export const getPermissions = (role: UserRole): RolePermissions => ROLE_PERMISSIONS[role];

export const hasPermission = (
  role: UserRole,
  permission: keyof RolePermissions
): boolean => ROLE_PERMISSIONS[role][permission];

export const ROLE_LABELS: Record<UserRole, string> = {
  user: 'Usuário',
  affiliate: 'Afiliado',
  moderator: 'Moderador',
  admin: 'Administrador',
  owner: 'Proprietário',
};

export const ROLE_HIERARCHY: UserRole[] = ['user', 'affiliate', 'moderator', 'admin', 'owner'];

export const isRoleHigherOrEqual = (role: UserRole, targetRole: UserRole): boolean => {
  return ROLE_HIERARCHY.indexOf(role) >= ROLE_HIERARCHY.indexOf(targetRole);
};
