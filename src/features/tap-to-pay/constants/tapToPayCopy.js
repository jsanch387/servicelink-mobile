import { i18n } from '../../../i18n';

/** @typedef {'preparing' | 'success' | 'error'} TapToPayPhase */

/** @typedef {'loading_intent' | 'intent_error' | 'preparing' | 'processing' | 'success' | 'error'} TapToPaySheetPhase */

export const TAP_TO_PAY_RECEIPT_ROW_LABEL = i18n.t('tapToPay.paidWithCard');

export const TAP_TO_PAY_SOMETHING_WENT_WRONG = i18n.t('tapToPay.somethingWentWrong');

export const TAP_TO_PAY_PAYMENT_NOT_COMPLETED = i18n.t('tapToPay.paymentNotCompleted');

/** English match token for incoming Stripe/terminal messages. */
export const TAP_TO_PAY_PAYMENT_CANCELED = 'Payment was canceled.';

export const TAP_TO_PAY_PAYMENT_TIMED_OUT = 'Payment timed out. Try again or mark as paid.';

export const TAP_TO_PAY_PAYMENT_TIMED_OUT_TITLE = i18n.t('tapToPay.paymentTimedOutTitle');

/** Short status line when {@link TAP_TO_PAY_PAYMENT_TIMED_OUT} is shown on the sheet. */
export const TAP_TO_PAY_PAYMENT_TIMED_OUT_STATUS = i18n.t('tapToPay.paymentTimedOutTitle');

export const TAP_TO_PAY_SETUP_NOT_FINISHED = "Tap to Pay setup wasn't finished.";

export const TAP_TO_PAY_SETUP_NOT_FINISHED_TITLE = i18n.t('tapToPay.setupNotFinishedTitle');

export const TAP_TO_PAY_PAYMENT_CANCELED_TITLE = i18n.t('tapToPay.paymentCanceledTitle');

export const TAP_TO_PAY_ERROR_RETRY_HINT = i18n.t('tapToPay.retryOrMarkPaid');

export const TAP_TO_PAY_TRY_AGAIN_HINT = i18n.t('tapToPay.tryAgain');

export const TAP_TO_PAY_MERCHANT_LIMIT_HINT = i18n.t('tapToPay.merchantLimitHint');

/** Internal identity for Apple's merchant cap. The screen shows {@link TAP_TO_PAY_MERCHANT_LIMIT_HINT}. English match token. */
export const TAP_TO_PAY_MERCHANT_LIMIT =
  "This iPhone has reached Apple's Tap to Pay merchant limit. Remove a merchant in Settings → Apple Account → Payment & Shipping, or try another iPhone.";

export const TAP_TO_PAY_TERMINAL_NOT_CONFIGURED = i18n.t('tapToPay.terminalNotConfigured');

export const TAP_TO_PAY_READER_NOT_CONNECTED =
  'Tap to Pay lost connection on this iPhone. Try again — keep the app open while collecting.';

export const TAP_TO_PAY_READER_NOT_CONNECTED_STATUS = i18n.t('tapToPay.couldntConnect');

export const TAP_TO_PAY_READER_NOT_CONNECTED_HINT = i18n.t('tapToPay.tryAgainKeepOpen');

export const TAP_TO_PAY_PREPARING_COLD = i18n.t('tapToPay.preparingCold');

export const TAP_TO_PAY_PREPARING_WARM = i18n.t('tapToPay.preparingWarm');

export const TAP_TO_PAY_PREPARING_HINT = i18n.t('tapToPay.preparingHint');

export const TAP_TO_PAY_PROCESSING_STATUS = i18n.t('tapToPay.processing');

export const TAP_TO_PAY_PROCESSING_HINT = i18n.t('tapToPay.processingHint');

/** Apple checklist 5.1.3 — PaymentCardReaderError.osVersionNotSupported / unsupported iOS. English match token. */
export const TAP_TO_PAY_IOS_UPDATE_REQUIRED =
  'Tap to Pay on iPhone requires a newer version of iOS. Open Settings → General → Software Update, install the latest update, then try again.';

/** Short status line when {@link TAP_TO_PAY_IOS_UPDATE_REQUIRED} is shown on the sheet. */
export const TAP_TO_PAY_IOS_UPDATE_REQUIRED_STATUS = i18n.t('tapToPay.updateIphone');

export const TAP_TO_PAY_IOS_UPDATE_REQUIRED_HINT = i18n.t('tapToPay.updateIosHint');

/** @typedef {'intent' | 'collection'} TapToPayErrorContext */

/** Max length before we collapse API/terminal errors to the generic line. */
const TAP_TO_PAY_STATUS_LINE_MAX = 32;

/**
 * @param {string | null | undefined} code
 * @param {string | null | undefined} message
 */
export function isTapToPayCanceledTerminalError(code, message) {
  const normalizedCode = String(code ?? '')
    .trim()
    .toUpperCase();
  const lower = String(message ?? '').toLowerCase();
  if (normalizedCode.includes('CANCEL')) {
    return true;
  }
  return lower.includes('canceled') || lower.includes('cancelled') || lower.includes('cancelad');
}

/**
 * Stripe Terminal / reader timeouts during card presentation or collection.
 *
 * @param {string | null | undefined} code
 * @param {string | null | undefined} message
 */
export function isTapToPayTimeoutTerminalError(code, message) {
  const normalizedCode = String(code ?? '')
    .trim()
    .toUpperCase();
  const lower = String(message ?? '').toLowerCase();
  if (normalizedCode.includes('TIMEOUT') || normalizedCode === 'READER_BUSY') {
    return true;
  }
  return (
    lower.includes('timed out') ||
    lower.includes('timeout') ||
    lower.includes('time out') ||
    lower.includes('tiempo de espera') ||
    lower.includes('agotó el tiempo') ||
    lower.includes('expiro') ||
    lower.includes('expiró')
  );
}

/**
 * Stripe often returns READER_SOFTWARE_UPDATE_FAILED when the merchant dismisses Apple linking.
 *
 * @param {string | null | undefined} code
 * @param {string | null | undefined} message
 */
export function isTapToPayAppleLinkTerminalError(code, message) {
  const normalizedCode = String(code ?? '')
    .trim()
    .toUpperCase();
  const lower = String(message ?? '').toLowerCase();
  if (normalizedCode === 'READER_MERCHANT_BLOCKED') {
    return true;
  }
  if (normalizedCode !== 'READER_SOFTWARE_UPDATE_FAILED') {
    return false;
  }
  return (
    lower.includes('link merchant') || lower.includes('apple id') || lower.includes('good standing')
  );
}

/**
 * User-facing hint under the sheet title — never show raw Stripe SDK paragraphs.
 *
 * @param {string | null | undefined} message
 * @param {TapToPayErrorContext} [context='collection']
 */
export function formatTapToPayErrorHint(message, context = 'collection') {
  const text = message?.trim();
  if (!text) {
    return context === 'collection' ? i18n.t('tapToPay.retryOrMarkPaid') : null;
  }

  const lower = text.toLowerCase();
  if (
    text === TAP_TO_PAY_IOS_UPDATE_REQUIRED ||
    lower.includes('newer version of ios') ||
    lower.includes('os version not supported') ||
    lower.includes('software update')
  ) {
    return i18n.t('tapToPay.updateIosHint');
  }
  if (text === TAP_TO_PAY_MERCHANT_LIMIT || lower.includes('merchant limit')) {
    return i18n.t('tapToPay.merchantLimitHint');
  }
  if (
    text === TAP_TO_PAY_READER_NOT_CONNECTED ||
    lower.includes('no reader is connected') ||
    lower.includes('connect to a reader') ||
    lower.includes('lost connection')
  ) {
    return i18n.t('tapToPay.tryAgainKeepOpen');
  }
  if (isTapToPayCanceledTerminalError(null, text)) {
    return i18n.t('tapToPay.retryOrMarkPaid');
  }
  if (isTapToPayTimeoutTerminalError(null, text) || text === TAP_TO_PAY_PAYMENT_TIMED_OUT) {
    return i18n.t('tapToPay.tryAgain');
  }
  if (lower.includes('declined') || lower.includes('rechazad')) {
    return i18n.t('tapToPay.tryAnotherCard');
  }
  if (
    lower.includes('link merchant') ||
    lower.includes('apple id') ||
    text === TAP_TO_PAY_SETUP_NOT_FINISHED
  ) {
    return i18n.t('tapToPay.tryAgain');
  }
  if (lower.includes('sign in')) {
    return i18n.t('tapToPay.signInThenTryAgain');
  }
  if (lower.includes('nothing to collect')) {
    return i18n.t('tapToPay.checkAmountThenTryAgain');
  }
  if (lower.includes('network') || lower.includes('connection')) {
    return i18n.t('tapToPay.checkInternetThenTryAgain');
  }
  if (lower.includes('not found')) {
    return i18n.t('tapToPay.goBackOpenAppointment');
  }
  if (lower.includes('mark work done')) {
    return i18n.t('tapToPay.finishVisitThenPay');
  }
  if (lower.includes('too quickly')) {
    return i18n.t('tapToPay.waitThenTryAgain');
  }
  if (
    lower.includes('stripe') ||
    lower.includes('set up') ||
    lower.includes('setup') ||
    lower.includes('not configured') ||
    lower.includes('entitlement')
  ) {
    return i18n.t('tapToPay.finishSetupThenTryAgain');
  }
  return context === 'collection'
    ? i18n.t('tapToPay.retryOrMarkPaid')
    : i18n.t('tapToPay.tryAgain');
}

/**
 * Short label under the error icon — keeps long server messages off the sheet.
 *
 * @param {string | null | undefined} message
 * @param {TapToPayErrorContext} [context='intent']
 */
export function formatTapToPayErrorStatusLine(message, context = 'intent') {
  const text = message?.trim();
  if (!text) {
    return context === 'collection'
      ? i18n.t('tapToPay.paymentNotCompleted')
      : i18n.t('tapToPay.somethingWentWrong');
  }

  const lower = text.toLowerCase();

  if (text === TAP_TO_PAY_PAYMENT_CANCELED || isTapToPayCanceledTerminalError(null, text)) {
    return context === 'collection'
      ? i18n.t('tapToPay.paymentCanceledTitle')
      : i18n.t('tapToPay.setupCanceled');
  }
  if (text === TAP_TO_PAY_PAYMENT_TIMED_OUT || isTapToPayTimeoutTerminalError(null, text)) {
    return i18n.t('tapToPay.paymentTimedOutTitle');
  }
  if (text === TAP_TO_PAY_SETUP_NOT_FINISHED || text === TAP_TO_PAY_MERCHANT_LIMIT) {
    return context === 'collection'
      ? text === TAP_TO_PAY_MERCHANT_LIMIT
        ? i18n.t('tapToPay.tooManyBusinesses')
        : i18n.t('tapToPay.setupDidntFinish')
      : i18n.t('tapToPay.somethingWentWrong');
  }
  if (
    isTapToPayAppleLinkTerminalError(null, text) ||
    lower.includes('link merchant') ||
    lower.includes('apple id') ||
    lower.includes('good standing')
  ) {
    return context === 'collection'
      ? i18n.t('tapToPay.setupDidntFinish')
      : i18n.t('tapToPay.somethingWentWrong');
  }
  if (lower.includes('merchant limit')) {
    return i18n.t('tapToPay.tooManyBusinesses');
  }

  if (lower.includes('sign in')) {
    return i18n.t('tapToPay.signInAgain');
  }
  if (
    lower.includes('no reader is connected') ||
    lower.includes('connect to a reader') ||
    text === TAP_TO_PAY_READER_NOT_CONNECTED
  ) {
    return i18n.t('tapToPay.couldntConnect');
  }
  if (
    lower.includes('terminal') ||
    lower.includes('reader') ||
    lower.includes('location') ||
    lower.includes('tap to pay reader') ||
    lower.includes('not configured')
  ) {
    return i18n.t('tapToPay.notReadyYet');
  }
  if (lower.includes('missing tap to pay on iphone') || lower.includes('entitlement')) {
    return i18n.t('tapToPay.notAvailable');
  }
  if (
    lower.includes('requires a newer version of ios') ||
    lower.includes('os version not supported') ||
    lower.includes('software update')
  ) {
    return i18n.t('tapToPay.updateIphone');
  }
  if (lower.includes('stripe') || lower.includes('set up') || lower.includes('setup')) {
    return i18n.t('tapToPay.paymentsArentReady');
  }
  if (lower.includes('network') || lower.includes('connection')) {
    return i18n.t('tapToPay.noConnection');
  }
  if (lower.includes('not found')) {
    return i18n.t('tapToPay.appointmentNotFound');
  }
  if (lower.includes('mark work done')) {
    return i18n.t('tapToPay.finishVisitFirst');
  }
  if (lower.includes('too quickly')) {
    return i18n.t('tapToPay.tryAgainShortly');
  }
  if (lower.includes('nothing to collect') || lower.includes('nada que cobrar')) {
    return i18n.t('tapToPay.nothingToCharge');
  }
  if (lower.includes('could not be verified') || lower.includes('no se pudo verificar')) {
    return i18n.t('tapToPay.paymentNotCompleted');
  }
  if (lower.includes('amount does not match') || lower.includes('monto del pago no coincide')) {
    return i18n.t('tapToPay.paymentNotCompleted');
  }

  if (context === 'collection') {
    if (lower.includes('declined') || lower.includes('rechazad') || lower.includes('card')) {
      return i18n.t('tapToPay.cardDeclined');
    }
    if (lower.includes('reader') || lower.includes('connect')) {
      return i18n.t('tapToPay.couldntConnect');
    }
    if (lower.includes('payment failed') || lower.includes('not completed')) {
      return i18n.t('tapToPay.paymentNotCompleted');
    }
    return text.length <= TAP_TO_PAY_STATUS_LINE_MAX
      ? text
      : i18n.t('tapToPay.paymentNotCompleted');
  }

  if (lower.includes('couldn') || lower.includes('start tap to pay') || lower.includes('connect')) {
    return i18n.t('tapToPay.somethingWentWrong');
  }

  if (text.length <= TAP_TO_PAY_STATUS_LINE_MAX) {
    return text;
  }

  return i18n.t('tapToPay.somethingWentWrong');
}

function formatUsd(amount) {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(safe);
}

/**
 * @param {TapToPayPhase} phase
 * @param {number} amountDue
 */
export function getTapToPayCopy(phase, amountDue) {
  const amount = formatUsd(amountDue);

  if (phase === 'success') {
    return {
      title: i18n.t('tapToPay.paymentReceived'),
      hint: i18n.t('tapToPay.chargedToCard', { amount }),
      statusLine: i18n.t('tapToPay.returningToReceipt'),
    };
  }

  if (phase === 'error') {
    return {
      title: i18n.t('tapToPay.cardDeclined'),
      hint: i18n.t('tapToPay.tryAnotherCard'),
      statusLine: i18n.t('tapToPay.cardDeclined'),
    };
  }

  if (phase === 'preparing') {
    return {
      title: i18n.t('tapToPay.title'),
      hint: i18n.t('tapToPay.preparingHint'),
      statusLine: i18n.t('tapToPay.preparingCold'),
    };
  }

  return {
    title: i18n.t('tapToPay.title'),
    hint: i18n.t('tapToPay.preparingHint'),
    statusLine: i18n.t('tapToPay.preparingCold'),
  };
}

export function formatTapToPayAmount(amount) {
  return formatUsd(amount);
}

/**
 * Sheet copy for loading, intent failures, and collection phases.
 *
 * @param {TapToPaySheetPhase} phase
 * @param {number} amountDue
 * @param {string | null | undefined} intentError
 * @param {{ readerWasWarm?: boolean }} [options]
 */
export function resolveTapToPaySheetCopy(phase, amountDue, intentError, options = {}) {
  if (phase === 'loading_intent') {
    return {
      title: i18n.t('tapToPay.title'),
      hint: i18n.t('tapToPay.preparingHint'),
      statusLine: options.readerWasWarm
        ? i18n.t('tapToPay.preparingWarm')
        : i18n.t('tapToPay.preparingCold'),
    };
  }

  if (phase === 'intent_error') {
    return {
      title: i18n.t('tapToPay.title'),
      hint: formatTapToPayErrorHint(intentError, 'intent'),
      statusLine: formatTapToPayErrorStatusLine(intentError, 'intent'),
    };
  }

  if (phase === 'error') {
    const statusLine = formatTapToPayErrorStatusLine(intentError, 'collection');
    let title = i18n.t('tapToPay.paymentNotCompleted');
    if (statusLine === i18n.t('tapToPay.paymentCanceledTitle')) {
      title = i18n.t('tapToPay.paymentCanceledTitle');
    } else if (statusLine === i18n.t('tapToPay.paymentTimedOutTitle')) {
      title = i18n.t('tapToPay.paymentTimedOutTitle');
    } else if (statusLine === i18n.t('tapToPay.setupDidntFinish')) {
      title = i18n.t('tapToPay.setupNotFinishedTitle');
    }

    return {
      title,
      hint: formatTapToPayErrorHint(intentError, 'collection'),
      statusLine,
    };
  }

  if (phase === 'preparing') {
    return {
      title: i18n.t('tapToPay.title'),
      hint: i18n.t('tapToPay.preparingHint'),
      statusLine: options.readerWasWarm
        ? i18n.t('tapToPay.preparingWarm')
        : i18n.t('tapToPay.preparingCold'),
    };
  }

  if (phase === 'processing') {
    return {
      title: i18n.t('tapToPay.title'),
      hint: i18n.t('tapToPay.processingHint'),
      statusLine: i18n.t('tapToPay.processing'),
    };
  }

  const mappedPhase = phase === 'success' ? phase : 'preparing';
  return getTapToPayCopy(mappedPhase, amountDue);
}
