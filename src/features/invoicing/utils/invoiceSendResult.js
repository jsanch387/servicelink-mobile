import { i18n } from '../../../i18n';

/**
 * What to show after a 200 from send. A channel that was not attempted is not a failure.
 *
 * @param {{
 *   emailAttempted?: boolean;
 *   emailSent?: boolean;
 *   emailError?: string | null;
 *   smsAttempted?: boolean;
 *   smsSent?: boolean;
 *   smsError?: string | null;
 * }} result
 * @returns {{ kind: 'sent' | 'warning' | 'failed'; message: string }}
 */
export function describeInvoiceSendResult(result) {
  const emailFailed = Boolean(result?.emailAttempted) && !result?.emailSent;
  const smsFailed = Boolean(result?.smsAttempted) && !result?.smsSent;
  const couldNotSend = i18n.t('invoices.couldNotSend', {
    defaultValue: 'Could not send this invoice.',
  });

  if (!emailFailed && !smsFailed) {
    return {
      kind: 'sent',
      message: i18n.t('invoices.invoiceSentMessage', { defaultValue: 'Invoice sent.' }),
    };
  }

  if (emailFailed && smsFailed) {
    return {
      kind: 'failed',
      message: result.emailError || result.smsError || couldNotSend,
    };
  }

  if (emailFailed && !result?.smsAttempted) {
    return { kind: 'failed', message: result.emailError || couldNotSend };
  }

  if (smsFailed && !result?.emailAttempted) {
    return { kind: 'failed', message: result.smsError || couldNotSend };
  }

  const sentLabel = emailFailed
    ? i18n.t('invoices.invoiceTexted', { defaultValue: 'Invoice texted.' })
    : i18n.t('invoices.invoiceEmailed', { defaultValue: 'Invoice emailed.' });
  const error = emailFailed ? result.emailError : result.smsError;
  return { kind: 'warning', message: error ? `${sentLabel} ${error}` : sentLabel };
}

/**
 * Confirmation copy under the success title. A partial delivery keeps the warning.
 *
 * @param {Parameters<typeof describeInvoiceSendResult>[0]} result
 * @param {{ customerEmail?: string | null }} [contact]
 */
export function invoiceSendConfirmationBody(result, contact = {}) {
  const outcome = describeInvoiceSendResult(result);
  if (outcome.kind === 'warning') return outcome.message;
  const email = String(contact.customerEmail ?? '').trim();
  if (result?.emailSent && result?.smsSent) {
    return i18n.t('invoices.weveEmailedAndTexted', {
      defaultValue: "We've emailed and texted the invoice.",
    });
  }
  if (result?.emailSent && email) {
    return i18n.t('invoices.weveSentInvoiceTo', {
      email,
      defaultValue: "We've sent the invoice to {{email}}.",
    });
  }
  if (result?.emailSent) return i18n.t('invoices.weveEmailedInvoice');
  if (result?.smsSent) {
    return i18n.t('invoices.weveTextedInvoice', { defaultValue: "We've texted the invoice." });
  }
  return i18n.t('invoices.weveSentInvoice', { defaultValue: "We've sent the invoice." });
}
