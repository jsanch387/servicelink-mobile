import { i18n } from '../../../i18n';

/**
 * @param {unknown} error
 * @returns {string}
 */
export function mapMaintenanceDeleteError(error) {
  const message =
    error && typeof error === 'object' && 'message' in error && typeof error.message === 'string'
      ? error.message.trim()
      : '';
  const code =
    error && typeof error === 'object' && 'code' in error ? String(error.code ?? '') : '';
  const lower = message.toLowerCase();

  if (
    code === '42501' ||
    code === 'PGRST301' ||
    lower.includes('permission denied') ||
    lower.includes('row-level security')
  ) {
    return i18n.t('maintenance.noPermissionRemove');
  }

  if (message) {
    return message;
  }

  return i18n.t('maintenance.couldNotRemoveRetry');
}
