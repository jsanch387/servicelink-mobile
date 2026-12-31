import { appDateLocale, i18n } from '../../../i18n';
import { DEPOSIT_AMOUNT_MODE } from '../../payments/constants/depositAmount';
import {
  isPositiveDepositAmount,
  sanitizeFixedDepositInput,
  sanitizePercentageDepositInput,
} from '../../payments/utils/depositAmountModel';
import { isValidCalendarYyyyMmDd } from '../../quotes/utils/formatScheduledDateDisplay';
import { MARKETING_CAMPAIGN_KIND } from '../constants';

/**
 * @typedef {object} MarketingCampaign
 * @property {string} id
 * @property {import('../constants').MarketingCampaignKind} kind
 * @property {string} name
 * @property {string} [code]
 * @property {import('../../payments/constants/depositAmount').DEPOSIT_AMOUNT_MODE} discountMode
 * @property {string} discountAmount
 * @property {string} startDateYyyyMmDd
 * @property {string} endDateYyyyMmDd
 * @property {boolean} [isEnabled]
 * @property {string} createdAtIso
 * @property {number} [currentUseCount]
 * @property {boolean} [oneUsePerCustomer]
 */

function createCampaignId() {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }
  return `campaign_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * @param {string} raw
 */
export function sanitizePromoCodeInput(raw) {
  return String(raw ?? '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 20);
}

/**
 * @param {string} yyyyMmDd
 */
function parseLocalYyyyMmDd(yyyyMmDd) {
  const s = String(yyyyMmDd ?? '').trim();
  if (!isValidCalendarYyyyMmDd(s)) return null;
  const [y, mo, d] = s.split('-').map((x) => Number(x));
  return new Date(y, mo - 1, d);
}

/**
 * @param {string} startDateYyyyMmDd
 * @param {string} endDateYyyyMmDd
 * @returns {import('../constants').MarketingCampaignStatus}
 */
export function deriveMarketingCampaignStatus(startDateYyyyMmDd, endDateYyyyMmDd) {
  const start = parseLocalYyyyMmDd(startDateYyyyMmDd);
  const end = parseLocalYyyyMmDd(endDateYyyyMmDd);
  if (!start || !end) return 'active';

  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (todayStart < start) return 'scheduled';
  if (todayStart > end) return 'ended';
  return 'active';
}

/**
 * @param {import('../constants').MarketingCampaignKind} kind
 */
export function marketingKindLabel(kind) {
  return kind === MARKETING_CAMPAIGN_KIND.SALE
    ? i18n.t('marketing.sale', { defaultValue: 'Sale' })
    : i18n.t('marketing.promoCode', { defaultValue: 'Promo code' });
}

/**
 * @param {import('../constants').MarketingCampaignStatus} status
 */
export function marketingStatusLabel(status) {
  if (status === 'disabled') return i18n.t('marketing.statusOff', { defaultValue: 'Off' });
  if (status === 'active') return i18n.t('marketing.statusActive', { defaultValue: 'Active' });
  if (status === 'ended') return i18n.t('marketing.statusEnded', { defaultValue: 'Ended' });
  return i18n.t('marketing.statusScheduled', { defaultValue: 'Scheduled' });
}

/**
 * @param {MarketingCampaign} campaign
 */
export function isMarketingCampaignEnabled(campaign) {
  return campaign.isEnabled !== false;
}

/**
 * @param {MarketingCampaign} campaign
 * @returns {import('../constants').MarketingCampaignStatus}
 */
export function getMarketingCampaignDisplayStatus(campaign) {
  if (!isMarketingCampaignEnabled(campaign)) return 'disabled';
  return deriveMarketingCampaignStatus(campaign.startDateYyyyMmDd, campaign.endDateYyyyMmDd);
}

/**
 * @param {MarketingCampaign} campaign
 */
export function formatMarketingDiscountLabel(campaign) {
  const amount = String(campaign.discountAmount ?? '').trim();
  if (!amount) return i18n.t('marketing.discount', { defaultValue: 'Discount' });
  if (campaign.discountMode === DEPOSIT_AMOUNT_MODE.PERCENTAGE) {
    return i18n.t('marketing.percentOff', { amount, defaultValue: '{{amount}}% OFF' });
  }
  return i18n.t('marketing.amountOff', { amount, defaultValue: '${{amount}} OFF' });
}

/**
 * @param {string} startDateYyyyMmDd
 * @param {string} endDateYyyyMmDd
 */
export function formatMarketingDateRangeShort(startDateYyyyMmDd, endDateYyyyMmDd) {
  const start = parseLocalYyyyMmDd(startDateYyyyMmDd);
  const end = parseLocalYyyyMmDd(endDateYyyyMmDd);
  if (!start && !end) {
    return i18n.t('marketing.noDateLimit', { defaultValue: 'No date limit' });
  }
  if (!start || !end) {
    return i18n.t('marketing.noDateLimit', { defaultValue: 'No date limit' });
  }
  const fmt = (dt) =>
    dt.toLocaleDateString(appDateLocale(i18n.language), {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  return `${fmt(start)} – ${fmt(end)}`;
}

/**
 * @param {MarketingCampaign} campaign
 */
export function campaignHasDateRange(campaign) {
  return (
    isValidCalendarYyyyMmDd(String(campaign.startDateYyyyMmDd ?? '').trim()) &&
    isValidCalendarYyyyMmDd(String(campaign.endDateYyyyMmDd ?? '').trim())
  );
}

/**
 * @param {object} draft
 * @param {import('../constants').MarketingCampaignKind} draft.kind
 * @param {string} draft.name
 * @param {string} draft.code
 * @param {string} draft.discountMode
 * @param {string} draft.discountAmount
 * @param {string} draft.startDateYyyyMmDd
 * @param {string} draft.endDateYyyyMmDd
 * @param {boolean} [draft.useDates]
 */
export function validateMarketingCampaignDraft(draft) {
  const errors = {};

  const kind = draft.kind;
  const code = sanitizePromoCodeInput(draft.code);

  if (kind === MARKETING_CAMPAIGN_KIND.PROMO_CODE) {
    if (code.length < 3) {
      errors.code = i18n.t('marketing.codeMinLength', {
        defaultValue: 'Use at least 3 letters or numbers.',
      });
    } else if (!/^[A-Z0-9]+$/.test(code)) {
      errors.code = i18n.t('marketing.codeLettersNumbers', {
        defaultValue: 'Letters and numbers only.',
      });
    }
  } else {
    const name = String(draft.name ?? '').trim();
    if (!name) {
      errors.name = i18n.t('marketing.saleNameRequired', {
        defaultValue: 'Give this offer a name.',
      });
    } else if (name.length > 64) {
      errors.name = i18n.t('marketing.saleNameTooLong', {
        defaultValue: 'Keep the name under 64 characters.',
      });
    }
  }

  if (!isPositiveDepositAmount(draft.discountMode, draft.discountAmount)) {
    errors.discountAmount = i18n.t('marketing.discountGreaterThanZero', {
      defaultValue: 'Enter a discount greater than zero.',
    });
  } else if (draft.discountMode === DEPOSIT_AMOUNT_MODE.PERCENTAGE) {
    const pct = Number(String(draft.discountAmount ?? '').replace(/,/g, ''));
    if (Number.isFinite(pct) && pct > 100) {
      errors.discountAmount = i18n.t('marketing.percentMax100', {
        defaultValue: 'Percentage must be 100 or less.',
      });
    }
  }

  if (draft.useDates) {
    const start = String(draft.startDateYyyyMmDd ?? '').trim();
    const end = String(draft.endDateYyyyMmDd ?? '').trim();
    if (!isValidCalendarYyyyMmDd(start)) {
      errors.startDateYyyyMmDd = i18n.t('marketing.chooseStartDate', {
        defaultValue: 'Choose a start date.',
      });
    }
    if (!isValidCalendarYyyyMmDd(end)) {
      errors.endDateYyyyMmDd = i18n.t('marketing.chooseEndDate', {
        defaultValue: 'Choose an end date.',
      });
    }
    if (isValidCalendarYyyyMmDd(start) && isValidCalendarYyyyMmDd(end)) {
      const startDt = parseLocalYyyyMmDd(start);
      const endDt = parseLocalYyyyMmDd(end);
      if (startDt && endDt && endDt < startDt) {
        errors.endDateYyyyMmDd = i18n.t('marketing.endAfterStart', {
          defaultValue: 'End date must be on or after the start date.',
        });
      }
    }
  }

  return { errors, isValid: Object.keys(errors).length === 0 };
}

/**
 * @param {object} draft
 */
export function buildMarketingCampaignFromDraft(draft) {
  const kind = draft.kind;
  const code =
    kind === MARKETING_CAMPAIGN_KIND.PROMO_CODE ? sanitizePromoCodeInput(draft.code) : undefined;
  const name =
    kind === MARKETING_CAMPAIGN_KIND.PROMO_CODE ? (code ?? '') : String(draft.name ?? '').trim();

  const useDates = Boolean(draft.useDates);

  return {
    id: createCampaignId(),
    kind,
    name,
    code,
    discountMode: draft.discountMode,
    discountAmount:
      draft.discountMode === DEPOSIT_AMOUNT_MODE.PERCENTAGE
        ? sanitizePercentageDepositInput(draft.discountAmount)
        : sanitizeFixedDepositInput(draft.discountAmount),
    startDateYyyyMmDd: useDates ? String(draft.startDateYyyyMmDd ?? '').trim() : '',
    endDateYyyyMmDd: useDates ? String(draft.endDateYyyyMmDd ?? '').trim() : '',
    isEnabled: true,
    createdAtIso: new Date().toISOString(),
  };
}

/**
 * @param {MarketingCampaign} campaign
 * @returns {import('../constants').MarketingCampaignStatus}
 */
export function getMarketingCampaignStatus(campaign) {
  return deriveMarketingCampaignStatus(campaign.startDateYyyyMmDd, campaign.endDateYyyyMmDd);
}

/**
 * @param {object} draft
 */
export function validatePromoDraft(draft) {
  return validateMarketingCampaignDraft({
    ...draft,
    kind: MARKETING_CAMPAIGN_KIND.PROMO_CODE,
  });
}

/**
 * @param {object} draft
 */
export function validateSaleDraft(draft) {
  return validateMarketingCampaignDraft({
    ...draft,
    kind: MARKETING_CAMPAIGN_KIND.SALE,
    code: '',
  });
}

/**
 * @param {MarketingCampaign[]} campaigns
 * @param {import('../constants').MarketingCampaignKind} kind
 */
export function filterMarketingCampaignsByKind(campaigns, kind) {
  return campaigns.filter((c) => c.kind === kind);
}
