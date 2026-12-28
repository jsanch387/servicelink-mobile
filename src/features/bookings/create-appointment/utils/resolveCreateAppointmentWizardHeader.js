import { i18n } from '../../../../i18n';
import { CREATE_APPOINTMENT_STEP } from '../constants';

/**
 * Step-specific wizard header copy.
 *
 * @param {number} step
 * @param {{ title?: string; subtitle?: string } | undefined} meta
 * @param {{ title?: string; subtitle?: string } | null | undefined} [addressStepCopy]
 * @param {{
 *   servicePickPhase?: 'chooser' | 'catalog';
 *   isCustomJob?: boolean;
 *   jobNumber?: number;
 * }} [context]
 */
export function resolveCreateAppointmentWizardHeader(
  step,
  meta,
  addressStepCopy = null,
  context = {},
) {
  if (step === CREATE_APPOINTMENT_STEP.SERVICE && context.servicePickPhase === 'catalog') {
    const jobNumber = Math.max(1, Number(context.jobNumber) || 1);
    return {
      title:
        jobNumber > 1
          ? i18n.t('bookings.create.chooseServiceJob', { n: jobNumber })
          : i18n.t('bookings.create.chooseService'),
      subtitle:
        jobNumber > 1
          ? i18n.t('bookings.create.chooseServiceJobSubtitle')
          : i18n.t('bookings.create.chooseServiceSubtitle'),
    };
  }

  if (step === CREATE_APPOINTMENT_STEP.PRICING && context.isCustomJob) {
    return {
      title: i18n.t('bookings.create.customJob'),
      subtitle: i18n.t('bookings.create.customJobSubtitle'),
    };
  }

  if (step === CREATE_APPOINTMENT_STEP.REVIEW) {
    return { title: '', subtitle: '' };
  }

  if (step === CREATE_APPOINTMENT_STEP.ADDRESS && addressStepCopy) {
    return {
      title: addressStepCopy.title ?? meta?.title ?? '',
      subtitle: addressStepCopy.subtitle ?? meta?.subtitle ?? '',
    };
  }

  return {
    title: meta?.title ?? '',
    subtitle: meta?.subtitle ?? '',
  };
}
