import { i18n } from '../../../i18n';
import { productionWebApiHttpsGuard } from '../../../lib/productionWebApiHttpsGuard';
import { resolveStripeMobileCheckoutOrigin } from '../../../lib/stripeMobileCheckoutOrigin';
import { getTeamMembersCopy } from '../constants/teamMembersCopy';
import { storedTeamRole } from '../constants/teamRoles';
import { normalizeTeamRemoveSource } from './postTeamRemove';

/**
 * @param {unknown} body
 * @returns {string | null}
 */
function readServerErrorMessage(body) {
  if (body && typeof body === 'object') {
    if (typeof body.error === 'string' && body.error.trim()) return body.error.trim();
    if (typeof body.message === 'string' && body.message.trim()) return body.message.trim();
  }
  return null;
}

/**
 * @param {number} httpStatus
 * @param {string | null} serverMessage
 * @returns {string}
 */
export function mapTeamRoleHttpError(httpStatus, serverMessage) {
  const fallback = serverMessage?.trim() || null;
  if (httpStatus === 400) {
    return (
      fallback ||
      i18n.t('team.couldNotUpdateRole', {
        defaultValue: 'Could not update this role.',
      })
    );
  }
  if (httpStatus === 401) {
    return (
      fallback ||
      i18n.t('team.signInAgainToUpdateRole', {
        defaultValue: 'Sign in again to update a team role.',
      })
    );
  }
  if (httpStatus === 403) {
    return (
      fallback ||
      i18n.t('team.onlyOwnerCanChangeRoles', {
        defaultValue: 'Only the shop owner can change team roles.',
      })
    );
  }
  if (httpStatus === 404) {
    return fallback || getTeamMembersCopy().notFound;
  }
  if (httpStatus >= 500) {
    return (
      fallback ||
      i18n.t('team.couldntUpdateRoleRetry', {
        defaultValue: 'Couldn’t update this role. Try again in a moment.',
      })
    );
  }
  if (httpStatus === 0) {
    return (
      fallback ||
      i18n.t('team.networkError', {
        defaultValue: 'Network error. Check your connection and try again.',
      })
    );
  }
  return (
    fallback ||
    i18n.t('team.couldntUpdateRoleStatus', {
      status: httpStatus,
      defaultValue: `Couldn’t update this role (${httpStatus}).`,
    })
  );
}

/**
 * Owner changes a pending invite or an active hire's role.
 * Server writes `team_invites.role`, or `business_members.role` and the
 * accepted invite, so a later rejoin keeps the new role. Do not write those
 * tables from the app. Do not send `businessId`.
 *
 * @param {string | null | undefined} accessToken
 * @param {{ id?: string | null; source?: string | null; role?: string | null }} row
 * @returns {Promise<
 *   | { ok: true; role: 'member' | 'coordinator' | 'manager' }
 *   | { ok: false; error: Error; httpStatus: number; userMessage: string }
 * >}
 */
export async function patchTeamMemberRole(accessToken, row) {
  const origin = resolveStripeMobileCheckoutOrigin();
  const httpsErr = productionWebApiHttpsGuard(origin);
  if (httpsErr) {
    return {
      ok: false,
      error: httpsErr,
      httpStatus: 0,
      userMessage: mapTeamRoleHttpError(0, httpsErr.message),
    };
  }
  if (!accessToken) {
    return {
      ok: false,
      error: new Error(i18n.t('common.notSignedIn')),
      httpStatus: 0,
      userMessage: mapTeamRoleHttpError(401, null),
    };
  }

  const id = String(row?.id ?? '').trim();
  const source = normalizeTeamRemoveSource(row?.source);
  const role = storedTeamRole(row?.role);
  if (!id || !source) {
    return {
      ok: false,
      error: new Error(i18n.t('errors.missingIdOrSource')),
      httpStatus: 0,
      userMessage: mapTeamRoleHttpError(400, null),
    };
  }

  let res;
  try {
    res = await fetch(`${origin}/api/team/members`, {
      method: 'PATCH',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ id, source, role }),
    });
  } catch (err) {
    const error = err instanceof Error ? err : new Error('Network request failed');
    return {
      ok: false,
      error,
      httpStatus: 0,
      userMessage: mapTeamRoleHttpError(0, error.message),
    };
  }

  let payload = /** @type {{ success?: boolean; role?: string; error?: string } | null} */ (null);
  try {
    payload = await res.json();
  } catch {
    payload = null;
  }

  const serverError = readServerErrorMessage(payload);
  if (!res.ok || payload?.success !== true) {
    const userMessage = mapTeamRoleHttpError(res.status, serverError);
    return {
      ok: false,
      error: new Error(serverError || userMessage),
      httpStatus: res.status,
      userMessage,
    };
  }

  return { ok: true, role: storedTeamRole(payload?.role || role) };
}
