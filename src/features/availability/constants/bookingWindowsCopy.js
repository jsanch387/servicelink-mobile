import { i18n } from '../../../i18n';
import { getBufferTimeOptions, getMinimumNoticeOptions } from '../utils/availabilityModel';

export function getBookingWindowsCopy() {
  return {
    sectionTitle: i18n.t('availability.bookingTiming'),
    leadTimeRow: {
      title: i18n.t('availability.leadTime'),
      hint: i18n.t('availability.leadTimeHint'),
      noneLabel: i18n.t('availability.noLeadTime'),
      infoLabel: i18n.t('availability.aboutLeadTime'),
    },
    bufferTimeRow: {
      title: i18n.t('availability.bufferTime'),
      hint: i18n.t('availability.bufferTimeHint'),
      noneLabel: i18n.t('availability.noBufferTime'),
      infoLabel: i18n.t('availability.aboutBufferTime'),
    },
    leadTimeHowItWorks: {
      title: i18n.t('availability.howLeadTimeWorks'),
      intro: i18n.t('availability.leadIntro'),
      items: [
        {
          icon: 'today-outline',
          title: i18n.t('availability.noSameDay'),
          body: i18n.t('availability.noSameDayBody'),
        },
        {
          icon: 'calendar-outline',
          title: i18n.t('availability.coupleDaysOut'),
          body: i18n.t('availability.coupleDaysOutBody'),
        },
        {
          icon: 'flash-outline',
          title: i18n.t('availability.noLeadTimeTitle'),
          body: i18n.t('availability.noLeadTimeBody'),
        },
      ],
      optionalNote: i18n.t('availability.leadOptionalNote'),
    },
    bufferTimeHowItWorks: {
      title: i18n.t('availability.howBufferTimeWorks'),
      intro: i18n.t('availability.bufferIntro'),
      items: [
        {
          icon: 'sparkles-outline',
          title: i18n.t('availability.timeToReset'),
          body: i18n.t('availability.timeToResetBody'),
        },
        {
          icon: 'time-outline',
          title: i18n.t('availability.nineExample'),
          body: i18n.t('availability.nineExampleBody'),
        },
        {
          icon: 'calendar-outline',
          title: i18n.t('availability.howItAffects'),
          body: i18n.t('availability.howItAffectsBody'),
        },
      ],
      optionalNote: i18n.t('availability.bufferOptionalNote'),
    },
    dismissLabel: i18n.t('common.gotIt'),
    leadTimeOptions: getMinimumNoticeOptions(),
    bufferTimeOptions: getBufferTimeOptions(),
  };
}
