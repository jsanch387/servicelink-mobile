import { serviceDurationHHmmToMinutes } from '../../../components/ui/durationTime';
import { i18n } from '../../../i18n';

function numberOrNull(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

/** Owner-facing extra-time label (matches previous `formatAddonDurationMinutes` English). */
export function formatCatalogAddonDuration(rawMinutes) {
  const minutes = Math.round(Number(rawMinutes));
  if (!Number.isFinite(minutes) || minutes <= 0) return '';

  const h = Math.floor(minutes / 60);
  const m = minutes % 60;

  if (h === 0) {
    return i18n.t('quotes.durationMinutes', { count: m });
  }
  if (m === 0) {
    return h === 1
      ? i18n.t('quotes.durationHours', { count: 1 })
      : i18n.t('services.durationHrs', { count: h, defaultValue: '{{count}} hrs' });
  }
  return h === 1
    ? i18n.t('quotes.durationHoursMinutes', { hours: h, minutes: m })
    : i18n.t('services.durationHrsMinutes', {
        hours: h,
        minutes: m,
        defaultValue: '{{hours}} hrs {{minutes}} min',
      });
}

export function formatCatalogAddonDurationFromHHmm(hhmm) {
  return formatCatalogAddonDuration(serviceDurationHHmmToMinutes(hhmm));
}

/** Owner-facing duration on catalog service cards (`1h`, `1h 30m`). */
export function formatCatalogServiceDuration(minutesValue, withPlus = false) {
  const minutes = numberOrNull(minutesValue);
  if (minutes == null || minutes <= 0) {
    return withPlus
      ? i18n.t('services.durationPlusMinutes', { count: 0, defaultValue: '+{{count}} min' })
      : i18n.t('services.durationZero', { defaultValue: '0 min' });
  }
  if (withPlus) {
    return i18n.t('services.durationPlusMinutes', {
      count: minutes,
      defaultValue: '+{{count}} min',
    });
  }
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h <= 0) {
    return i18n.t('quotes.durationMinutes', { count: m });
  }
  if (m === 0) {
    return i18n.t('services.durationHoursCompact', { count: h, defaultValue: '{{count}}h' });
  }
  return i18n.t('services.durationHoursMinutesCompact', {
    hours: h,
    minutes: m,
    defaultValue: '{{hours}}h {{minutes}}m',
  });
}

/** Owner-facing duration on price-option rows (matches previous picker English). */
export function formatCatalogPickerDuration(hhmm) {
  const [hs, ms] = String(hhmm ?? '').split(':');
  const h = Math.min(10, Math.max(0, parseInt(hs, 10) || 0));
  const minuteHalf = ms === '30';
  if (h === 0 && minuteHalf) return i18n.t('quotes.durationMinutes', { count: 30 });
  if (!minuteHalf) {
    return h === 1
      ? i18n.t('quotes.durationHours', { count: 1 })
      : i18n.t('services.durationHrs', { count: h, defaultValue: '{{count}} hrs' });
  }
  return h === 1
    ? i18n.t('quotes.durationHoursMinutes', { hours: 1, minutes: 30 })
    : i18n.t('services.durationHrsMinutes', {
        hours: h,
        minutes: 30,
        defaultValue: '{{hours}} hrs {{minutes}} min',
      });
}
