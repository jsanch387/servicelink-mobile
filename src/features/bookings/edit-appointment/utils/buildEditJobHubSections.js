import { i18n } from '../../../../i18n';
import { CREATE_APPOINTMENT_STEP } from '../../create-appointment/constants';
import { formatEditJobAddonsHubSummary, truncateHubSummary } from './buildEditHubSections';

function vehicleSummary(vehicle) {
  const parts = [
    String(vehicle?.year ?? '').trim(),
    String(vehicle?.make ?? '').trim(),
    String(vehicle?.model ?? '').trim(),
  ].filter(Boolean);
  return parts.join(' ').trim() || i18n.t('bookings.edit.notSet');
}

/**
 * Mini-hub for editing one job. Add-ons live here when the visit has multiple
 * jobs; a single catalog job still uses the visit-hub Add-ons row.
 *
 * @param {object} args
 * @param {string} [args.jobTitle]
 * @param {boolean} [args.isCustomJob]
 * @param {boolean} args.pricingSkipped
 * @param {string | null} [args.selectedServiceId]
 * @param {unknown} args.selectedService
 * @param {object} args.vehicle
 * @param {boolean} [args.showAddonsSection]
 * @param {unknown[]} [args.selectedAddonRows]
 */
export function buildEditJobHubSections({
  jobTitle,
  isCustomJob = false,
  pricingSkipped,
  selectedServiceId = null,
  selectedService,
  vehicle,
  showAddonsSection = false,
  selectedAddonRows = [],
}) {
  const serviceName =
    String(selectedService?.name ?? '').trim() ||
    String(jobTitle ?? '').trim() ||
    i18n.t('bookings.edit.notSelected');
  const serviceSummary = truncateHubSummary(serviceName);
  const hasCatalogService = Boolean(String(selectedServiceId ?? '').trim());

  /** @type {import('./buildEditHubSections').EditHubSection[]} */
  const sections = [];

  if (isCustomJob) {
    sections.push({
      id: 'job-service',
      title: i18n.t('bookings.create.customJob'),
      summary: serviceSummary,
      icon: 'briefcase-outline',
      step: CREATE_APPOINTMENT_STEP.PRICING,
      summaryMaxLines: 2,
    });
  } else {
    sections.push({
      id: 'job-service',
      title: pricingSkipped ? i18n.t('common.service') : i18n.t('bookings.edit.serviceAndPricing'),
      summary: serviceSummary,
      icon: 'briefcase-outline',
      // Re-open pricing when tiers exist so owners can change option without re-picking service.
      step:
        !pricingSkipped && hasCatalogService
          ? CREATE_APPOINTMENT_STEP.PRICING
          : CREATE_APPOINTMENT_STEP.SERVICE,
      summaryMaxLines: 2,
    });
  }

  if (showAddonsSection && !isCustomJob) {
    sections.push({
      id: 'job-addons',
      title: i18n.t('bookings.create.addonsTitle'),
      summary: truncateHubSummary(formatEditJobAddonsHubSummary(selectedAddonRows)),
      icon: 'add-circle-outline',
      step: CREATE_APPOINTMENT_STEP.ADDONS,
      summaryMaxLines: 2,
    });
  }

  sections.push({
    id: 'job-vehicle',
    title: i18n.t('bookings.create.vehicle'),
    summary: truncateHubSummary(vehicleSummary(vehicle)),
    icon: 'car-sport-outline',
    step: CREATE_APPOINTMENT_STEP.VEHICLE,
    summaryMaxLines: 2,
  });

  return sections;
}
