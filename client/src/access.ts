import { getSession } from './session/auth';

type permissionData = {
  name: string;
  isAllowed: boolean;
};

const checkRoleHasPermission = (permission: string) => {
  const session = getSession();

  const hasPermission: boolean = session?.permissionData?.some(
    (v: permissionData) => v.name === permission && v.isAllowed
  );
  return hasPermission;
};

const checkUserManagementPermission = () => {
  const session = getSession();
  let allowAccess = false;
  if (session?.permissionData) {
    // eslint-disable-next-line no-restricted-syntax
    for (const { name, isAllowed } of session?.permissionData) {
      const permissionName = name?.split('_');

      if (
        isAllowed &&
        name?.startsWith('READ') &&
        permissionName?.length > 2 &&
        name?.endsWith('USER')
      ) {
        allowAccess = true;
      }
    }
  }
  return allowAccess;
};

// src/access.ts
const Access = () => {
  const session = getSession();
  return {
    // Navigation
    canViewUserManagement:
      checkUserManagementPermission() && session?.role?.name === 'ADMIN',
    canViewWorflowPermission:
      session?.role?.name === 'ADMIN' || session?.role?.name === 'SUPER_ADMIN',
    canViewRoleManagement: session?.role?.name === 'SUPER_ADMIN',
    canViewProfile: session?.role?.name !== 'SUPER_ADMIN',
    canViewReturningAvailable: session?.role?.name !== 'SUPER_ADMIN',
    canViewPipeline: session?.role?.name !== 'SUPER_ADMIN',
    canViewDashboard: session?.role?.name !== 'SUPER_ADMIN',
    canViewResources: session?.role?.name !== 'SUPER_ADMIN',
    canViewDashboardResource:
      session?.role?.name === 'ADMIN' || session?.role?.name === 'MANAGER',
    canViewDashboardFinancial: session?.role?.name === 'ADMIN',
    canViewDashboardTimeline:
      session?.role?.name === 'ADMIN' || session?.role?.name === 'MANAGER',
    canViewCommonHoliday:
    session?.role?.name !== 'MANAGER',
    canViewCompanyConfiguration:
      session?.role?.name !== 'MANAGER',
    canViewResetUserPassword:
      session?.role?.name !== 'MANAGER',
  };
};
export default Access;
