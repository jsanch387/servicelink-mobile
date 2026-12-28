import { i18n } from '../../../i18n';
import { serviceDurationHHmmToMinutes } from '../../../components/ui/durationTime';
import {
  QUOTE_CUSTOMER_EMAIL_MAX,
  QUOTE_CUSTOMER_NAME_MAX,
  QUOTE_NOTE_MAX,
  QUOTE_SERVICE_NAME_MAX,
  QUOTE_VEHICLE_MAKE_MAX,
  QUOTE_VEHICLE_MODEL_MAX,
  QUOTE_VEHICLE_YEAR_MAX,
} from '../constants/createQuoteFieldLimits';
import { isValidEmailFormat } from '../../../utils/email';
import { canonicalNanpDigits } from '../../../utils/phone';
import { isOptionalVehicleComplete } from '../../../utils/vehicle';
import { normalizeQuotePaymentOptions, quotePaymentCollection } from './quotePaymentOptions';
import { isQuoteVehicleFilled } from './quoteVehicles';

/**
 * @param {string} display
 * @returns {string | null} `HH:mm` 24h or null if invalid
 */
export function twelveHourDisplayToHhMm(display) {
  const raw = String(display ?? '').trim();
  const match = raw.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return null;
  let h = Number(match[1]);
  const m = match[2];
  if (m !== '00' && m !== '30') return null;
  const ap = match[3].toUpperCase();
  if (!Number.isFinite(h) || h < 1 || h > 12) return null;
  if (ap === 'PM' && h !== 12) h += 12;
  if (ap === 'AM' && h === 12) h = 0;
  return `${String(h).padStart(2, '0')}:${m}`;
}

/**
 * Maps a DB time (`HH:mm` / `HH:mm:ss`) to create-quote schedule strings (`TimeSelectField`):
 * `twelveHourDisplayToHhMm` only accepts `:00` and `:30`, so minutes are snapped to the nearest half hour.
 *
 * @param {string | null | undefined} timeRaw
 * @returns {string} e.g. `9:00 AM`, or empty when unparseable
 */
export function dbTimeToCreateQuoteTime12hSnapped(timeRaw) {
  const m = /^(\d{1,2}):(\d{2})/.exec(String(timeRaw ?? '').trim());
  if (!m) return '';
  let h = Number(m[1]) % 24;
  let min = Number(m[2]);
  if (!Number.isFinite(h) || !Number.isFinite(min)) return '';
  if (min < 15) min = 0;
  else if (min < 45) min = 30;
  else {
    min = 0;
    h = (h + 1) % 24;
  }
  const period = h >= 12 ? 'PM' : 'AM';
  let h12 = h % 12;
  if (h12 === 0) h12 = 12;
  return `${h12}:${String(min).padStart(2, '0')} ${period}`;
}

function isValidYyyyMmDd(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, mo, d] = s.split('-').map((x) => Number(x));
  const dt = new Date(y, mo - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === mo - 1 && dt.getDate() === d;
}

function trimOrNull(s) {
  const t = String(s ?? '').trim();
  return t || null;
}

/**
 * @typedef {object} SendQuoteFormInput
 * @property {string} businessSlug
 * @property {string} customerName
 * @property {string} customerEmail
 * @property {string} customerPhoneDisplay
 * @property {string} vehicleYear
 * @property {string} vehicleMake
 * @property {string} vehicleModel
 * @property {string} [vehicle2Year]
 * @property {string} [vehicle2Make]
 * @property {string} [vehicle2Model]
 * @property {string} serviceName
 * @property {string} priceUsdText
 * @property {string} durationHhMm
 * @property {string} note
 * @property {string | null | undefined} [serviceId]
 * @property {string | null | undefined} [servicePriceOptionId]
 * @property {number | null | undefined} [servicePriceCents]
 * @property {number | null | undefined} [totalDurationMinutes]
 * @property {Array<{
 *   id: string;
 *   name: string;
 *   priceCents: number;
 *   durationMinutes?: number;
 * }> | null | undefined} [addonDetails]
 * @property {'unset' | 'pick' | 'customer'} [scheduleMode]
 * @property {string} scheduledDateYyyyMmDd
 * @property {string} scheduledStartTime12h
 * @property {string[] | null | undefined} [paymentOptions]
 * @property {import('./quotePaymentOptions').QuotePaymentAvailability | null | undefined} [paymentAvailability]
 */

/**
 * @param {SendQuoteFormInput} input
 * @returns {{ ok: true, body: Record<string, unknown> } | { ok: false, message: string }}
 */
export function validateSendQuotePayload(input) {
  const businessSlug = String(input.businessSlug ?? '').trim();
  if (!businessSlug) {
    return {
      ok: false,
      message: i18n.t('quotes.businessSlugMissing'),
    };
  }

  const customerName = String(input.customerName ?? '').trim();
  if (!customerName) {
    return { ok: false, message: i18n.t('quotes.customerNameRequired') };
  }
  if (customerName.length > QUOTE_CUSTOMER_NAME_MAX) {
    return { ok: false, message: i18n.t('quotes.customerNameTooLong') };
  }

  const customerEmail = String(input.customerEmail ?? '').trim();
  if (!isValidEmailFormat(customerEmail)) {
    return { ok: false, message: i18n.t('quotes.enterValidCustomerEmail') };
  }
  if (customerEmail.length > QUOTE_CUSTOMER_EMAIL_MAX) {
    return { ok: false, message: i18n.t('quotes.emailTooLong') };
  }

  const phoneDigits = canonicalNanpDigits(input.customerPhoneDisplay);
  /** @type {string | undefined} */
  let customerPhone;
  if (phoneDigits.length > 0) {
    if (phoneDigits.length !== 10) {
      return { ok: false, message: i18n.t('quotes.phoneMustBeTenDigits') };
    }
    customerPhone = phoneDigits;
  }

  const serviceName = String(input.serviceName ?? '').trim();
  if (!serviceName) {
    return { ok: false, message: i18n.t('quotes.serviceNameRequired') };
  }
  if (serviceName.length > QUOTE_SERVICE_NAME_MAX) {
    return { ok: false, message: i18n.t('quotes.serviceNameTooLong') };
  }

  const priceRaw = String(input.priceUsdText ?? '')
    .replace(/\$/g, '')
    .trim();
  const priceNum = parseFloat(priceRaw);
  if (!Number.isFinite(priceNum) || priceNum < 0) {
    return { ok: false, message: i18n.t('quotes.enterValidPrice') };
  }
  const priceCents = Math.round(priceNum * 100);
  if (!Number.isFinite(priceCents) || priceCents < 0 || !Number.isInteger(priceCents)) {
    return { ok: false, message: i18n.t('quotes.enterValidPrice') };
  }

  const catalogServiceId = trimOrNull(input.serviceId);
  const durationOverride = Number(input.totalDurationMinutes);
  const durationMinutes =
    catalogServiceId && Number.isInteger(durationOverride) && durationOverride > 0
      ? durationOverride
      : serviceDurationHHmmToMinutes(input.durationHhMm);
  if (
    !Number.isFinite(durationMinutes) ||
    durationMinutes <= 0 ||
    !Number.isInteger(durationMinutes)
  ) {
    return { ok: false, message: i18n.t('quotes.chooseServiceDuration') };
  }

  const scheduledDate = String(input.scheduledDateYyyyMmDd ?? '').trim();
  const scheduleModeRaw = String(input.scheduleMode ?? '').trim();
  /** @type {'pick' | 'customer'} */
  const resolvedScheduleMode =
    scheduleModeRaw === 'customer' || scheduleModeRaw === 'pick'
      ? scheduleModeRaw
      : scheduledDate
        ? 'pick'
        : 'customer';
  const customerChoosesSchedule = resolvedScheduleMode === 'customer';

  /** @type {string | null} */
  let scheduledStartTime = null;
  if (!customerChoosesSchedule) {
    if (!isValidYyyyMmDd(scheduledDate)) {
      return { ok: false, message: i18n.t('quotes.scheduledDateInvalid') };
    }
    scheduledStartTime = twelveHourDisplayToHhMm(input.scheduledStartTime12h);
    if (!scheduledStartTime) {
      return { ok: false, message: i18n.t('quotes.chooseAStartTime') };
    }
  }

  const noteRaw = String(input.note ?? '');
  if (noteRaw.length > QUOTE_NOTE_MAX) {
    return { ok: false, message: i18n.t('quotes.noteTooLong', { count: QUOTE_NOTE_MAX }) };
  }
  const note = trimOrNull(input.note);
  const vehicleYear = trimOrNull(input.vehicleYear);
  if (vehicleYear && vehicleYear.length > QUOTE_VEHICLE_YEAR_MAX) {
    return { ok: false, message: i18n.t('quotes.vehicleYearInvalid') };
  }
  const vehicleMake = trimOrNull(input.vehicleMake);
  if (vehicleMake && vehicleMake.length > QUOTE_VEHICLE_MAKE_MAX) {
    return { ok: false, message: i18n.t('quotes.vehicleMakeTooLong') };
  }
  const vehicleModel = trimOrNull(input.vehicleModel);
  if (vehicleModel && vehicleModel.length > QUOTE_VEHICLE_MODEL_MAX) {
    return { ok: false, message: i18n.t('quotes.vehicleModelTooLong') };
  }
  const firstVehicle = {
    year: vehicleYear,
    make: vehicleMake,
    model: vehicleModel,
  };
  if (!isOptionalVehicleComplete(firstVehicle)) {
    return {
      ok: false,
      message: i18n.t('quotes.enterValidVehicleOrBlank'),
    };
  }

  const secondVehicle = {
    year: trimOrNull(input.vehicle2Year),
    make: trimOrNull(input.vehicle2Make),
    model: trimOrNull(input.vehicle2Model),
  };
  if (isQuoteVehicleFilled(secondVehicle) && !isQuoteVehicleFilled(firstVehicle)) {
    return {
      ok: false,
      message: i18n.t('quotes.addFirstVehicleFirst'),
    };
  }
  if (secondVehicle.year && secondVehicle.year.length > QUOTE_VEHICLE_YEAR_MAX) {
    return { ok: false, message: i18n.t('quotes.secondVehicleYearInvalid') };
  }
  if (secondVehicle.make && secondVehicle.make.length > QUOTE_VEHICLE_MAKE_MAX) {
    return { ok: false, message: i18n.t('quotes.secondVehicleMakeTooLong') };
  }
  if (secondVehicle.model && secondVehicle.model.length > QUOTE_VEHICLE_MODEL_MAX) {
    return { ok: false, message: i18n.t('quotes.secondVehicleModelTooLong') };
  }
  if (!isOptionalVehicleComplete(secondVehicle)) {
    return {
      ok: false,
      message: i18n.t('quotes.enterValidSecondVehicleOrRemove'),
    };
  }

  const paymentOptions = normalizeQuotePaymentOptions(
    input.paymentOptions,
    input.paymentAvailability,
  );
  if (!paymentOptions.ok) {
    return paymentOptions;
  }

  /** @type {Record<string, unknown>} */
  const body = {
    businessSlug,
    customerName,
    customerEmail,
    serviceName,
    priceCents,
    durationMinutes,
    paymentCollection: quotePaymentCollection(paymentOptions.methods),
  };

  if (catalogServiceId) {
    const servicePriceCents = Number(input.servicePriceCents);
    if (
      !Number.isFinite(servicePriceCents) ||
      !Number.isInteger(servicePriceCents) ||
      servicePriceCents < 0
    ) {
      return { ok: false, message: i18n.t('quotes.catalogServicePriceInvalid') };
    }

    const addonDetails = Array.isArray(input.addonDetails) ? input.addonDetails : [];
    const normalizedAddonDetails = [];
    for (const addon of addonDetails) {
      const id = String(addon?.id ?? '').trim();
      const name = String(addon?.name ?? '').trim();
      const addonPriceCents = Number(addon?.priceCents);
      const addonDurationRaw = addon?.durationMinutes;
      const hasDuration = addonDurationRaw !== undefined && addonDurationRaw !== null;
      const addonDurationMinutes = Number(addonDurationRaw);

      if (
        !id ||
        !name ||
        !Number.isInteger(addonPriceCents) ||
        addonPriceCents < 0 ||
        (hasDuration && (!Number.isInteger(addonDurationMinutes) || addonDurationMinutes <= 0))
      ) {
        return { ok: false, message: i18n.t('quotes.addonsInvalid') };
      }

      normalizedAddonDetails.push({
        id,
        name,
        priceCents: addonPriceCents,
        ...(hasDuration ? { durationMinutes: addonDurationMinutes } : {}),
      });
    }

    body.serviceId = catalogServiceId;
    body.servicePriceCents = servicePriceCents;
    const servicePriceOptionId = trimOrNull(input.servicePriceOptionId);
    if (servicePriceOptionId) {
      body.servicePriceOptionId = servicePriceOptionId;
    }
    if (normalizedAddonDetails.length > 0) {
      body.addonDetails = normalizedAddonDetails;
    }
  }

  if (!customerChoosesSchedule && scheduledDate && scheduledStartTime) {
    body.scheduledDate = scheduledDate;
    body.scheduledStartTime = scheduledStartTime;
  }

  if (customerPhone) {
    body.customerPhone = customerPhone;
  }
  if (vehicleYear) {
    body.vehicleYear = vehicleYear;
  }
  if (vehicleMake) {
    body.vehicleMake = vehicleMake;
  }
  if (vehicleModel) {
    body.vehicleModel = vehicleModel;
  }
  if (note) {
    body.note = note;
  }

  return { ok: true, body };
}
