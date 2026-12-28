import { i18n } from '../../../../i18n';
import { isPlaceholderAssigneeLabel } from './buildAssigneesFromShopRoster';

/**
 * Name to show when this job is assigned to the signed-in person and the
 * shop roster has no real name. Empty when the account has no name.
 *
 * @param {{ user_metadata?: { full_name?: string; name?: string } } | null | undefined} user
 * @returns {string}
 */
export function readSignedInPersonName(user) {
  const meta = user?.user_metadata ?? {};
  const name = String(meta.full_name ?? meta.name ?? '').trim();
  if (!name || isPlaceholderAssigneeLabel(name)) {
    return '';
  }
  return name;
}

/**
 * Details “Assigned to” value. A real roster name wins. The signed-in person
 * sees their name, or You, instead of the placeholder Member.
 *
 * @param {{
 *   assignedUserId?: string | null;
 *   rosterLabel?: string | null;
 *   selfUserId?: string | null;
 *   selfName?: string | null;
 * }} input
 * @returns {string}
 */
export function resolveAssigneeDetailsLabel({
  assignedUserId,
  rosterLabel,
  selfUserId,
  selfName,
} = {}) {
  const id = typeof assignedUserId === 'string' ? assignedUserId.trim() : '';
  if (!id) {
    return i18n.t('bookings.unassigned');
  }
  const roster = String(rosterLabel ?? '').trim();
  if (roster && !isPlaceholderAssigneeLabel(roster)) {
    return roster;
  }
  const mine = typeof selfUserId === 'string' ? selfUserId.trim() : '';
  if (mine && mine === id) {
    const name = String(selfName ?? '').trim();
    if (name && !isPlaceholderAssigneeLabel(name)) {
      return name;
    }
    return i18n.t('bookings.you');
  }
  return roster || i18n.t('bookings.assigned');
}
