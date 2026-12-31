import { i18n } from '../../../i18n';

/** @typedef {{ id: string; title: string; subtitle: string }} CreateQuoteWizardStepDef */

/** Synthetic id when quoting a job that is not in the services catalog. */
export const CREATE_QUOTE_CUSTOM_JOB_ID = '__custom_job__';

/**
 * When `true`, customer / vehicle / input steps render fields inside a `SurfaceCard`.
 * Set to `false` for the previous flat-on-shell layout (one-line revert before commit).
 */
export const CREATE_QUOTE_WRAP_INPUT_STEPS_IN_SURFACE_CARD = true;

/**
 * Second vehicle on create-quote. Off until we revisit — keep the wiring,
 * hide add-another / prefill / send of vehicle 2.
 */
export const CREATE_QUOTE_SECOND_VEHICLE_ENABLED = false;

/** Vertical gap between form fields (mobile-friendly rhythm). */
export const CREATE_QUOTE_FIELD_GAP = 20;

/**
 * Logical wizard step indices (pricing/details, add-ons, and calendar pick may be skipped).
 * @type {Readonly<{
 *   CUSTOMER: 0;
 *   VEHICLE: 1;
 *   SERVICE: 2;
 *   DETAILS: 3;
 *   ADDONS: 4;
 *   SCHEDULE: 5;
 *   SCHEDULE_PICK: 6;
 *   PAYMENT: 7;
 *   REVIEW: 8;
 * }>}
 */
export const CREATE_QUOTE_STEP = Object.freeze({
  CUSTOMER: 0,
  VEHICLE: 1,
  SERVICE: 2,
  DETAILS: 3,
  ADDONS: 4,
  SCHEDULE: 5,
  SCHEDULE_PICK: 6,
  PAYMENT: 7,
  REVIEW: 8,
});

/** Live wizard titles — call at read time so language changes apply. */
export function getCreateQuoteWizardSteps() {
  return [
    {
      id: 'customer',
      title: i18n.t('common.customer'),
      subtitle: i18n.t('quotes.stepCustomerSubtitle'),
    },
    {
      id: 'vehicle',
      title: i18n.t('quotes.vehicle'),
      subtitle: i18n.t('quotes.stepVehicleSubtitle'),
    },
    {
      id: 'service',
      title: i18n.t('quotes.whatsTheJob'),
      subtitle: i18n.t('quotes.stepServiceSubtitle'),
    },
    {
      id: 'details',
      title: i18n.t('quotes.jobDetails'),
      subtitle: i18n.t('quotes.stepDetailsSubtitle'),
    },
    {
      id: 'addons',
      title: i18n.t('quotes.addons'),
      subtitle: i18n.t('quotes.stepAddonsSubtitle'),
    },
    {
      id: 'schedule',
      title: i18n.t('quotes.schedule'),
      subtitle: i18n.t('quotes.stepScheduleSubtitle'),
    },
    {
      id: 'schedule_pick',
      title: i18n.t('quotes.dateAndTimeLong'),
      subtitle: i18n.t('quotes.stepSchedulePickSubtitle'),
    },
    {
      id: 'payment',
      title: i18n.t('quotes.payment'),
      subtitle: '',
    },
    {
      id: 'review',
      title: i18n.t('quotes.review'),
      subtitle: i18n.t('quotes.stepReviewSubtitle'),
    },
  ];
}

export function getCreateQuoteCatalogPickCopy() {
  return {
    title: i18n.t('quotes.chooseAService'),
    subtitle: i18n.t('quotes.chooseAServiceSubtitle'),
  };
}

export function getCreateQuoteCustomDetailsCopy() {
  return {
    title: i18n.t('quotes.customJob'),
    subtitle: i18n.t('quotes.customJobSubtitle'),
  };
}

export function getCreateQuotePricingDetailsCopy() {
  return {
    title: i18n.t('quotes.chooseAnOption'),
    subtitle: i18n.t('quotes.chooseAnOptionSubtitle'),
  };
}

/** @type {CreateQuoteWizardStepDef[]} */
export const CREATE_QUOTE_WIZARD_STEPS = getCreateQuoteWizardSteps();

/** Copy when browsing the services catalog list. */
export const CREATE_QUOTE_CATALOG_PICK_COPY = getCreateQuoteCatalogPickCopy();

/** Copy when details step is the custom-job form. */
export const CREATE_QUOTE_CUSTOM_DETAILS_COPY = getCreateQuoteCustomDetailsCopy();

/** Copy when details step is catalog pricing options. */
export const CREATE_QUOTE_PRICING_DETAILS_COPY = getCreateQuotePricingDetailsCopy();

export const CREATE_QUOTE_WIZARD_STEP_COUNT = CREATE_QUOTE_WIZARD_STEPS.length;
