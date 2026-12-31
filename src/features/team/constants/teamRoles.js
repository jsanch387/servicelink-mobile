import { i18n } from '../../../i18n';

/** Roles the owner can assign. The account owner is not one of these. */
export const ASSIGNABLE_TEAM_ROLES = ['member', 'coordinator', 'manager'];

export function getTeamRoleCopy() {
  return {
    member: {
      label: i18n.t('team.roleMember', { defaultValue: 'Member' }),
      description: i18n.t('team.roleMemberBody', {
        defaultValue: 'Sees appointments assigned to them. Can run those jobs and take payment.',
      }),
    },
    coordinator: {
      label: i18n.t('team.roleCoordinator', { defaultValue: 'Coordinator' }),
      description: i18n.t('team.roleCoordinatorBody', {
        defaultValue:
          'Sees every appointment. Can assign them, and add, reschedule, cancel, and delete.',
      }),
    },
    manager: {
      label: i18n.t('team.roleManager', { defaultValue: 'Manager' }),
      description: i18n.t('team.roleManagerBody', {
        defaultValue:
          'Same as Coordinator, plus customers, quotes, invoices, expenses, and the shop.',
      }),
    },
  };
}

export const TEAM_ROLE_COPY = getTeamRoleCopy();

/**
 * @param {string | null | undefined} value
 * @returns {'member' | 'coordinator' | 'manager'}
 */
export function storedTeamRole(value) {
  if (value === 'coordinator' || value === 'manager') return value;
  return 'member';
}

/**
 * @param {string | null | undefined} value
 */
export function teamRoleCopy(value) {
  return getTeamRoleCopy()[storedTeamRole(value)];
}

export function getAssignableTeamRoleOptions() {
  const copy = getTeamRoleCopy();
  return ASSIGNABLE_TEAM_ROLES.map((role) => ({
    value: role,
    label: copy[role].label,
    description: copy[role].description,
  }));
}
