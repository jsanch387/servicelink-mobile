import { i18n } from '../../../i18n';

function expoGoMessage() {
  return i18n.t('errors.tapToPayNeedsDevBuildShort');
}

/**
 * Expo Go stub — Stripe Terminal is not available.
 */
export function useTapToPayTerminalCollection() {
  return {
    collectPayment: async () => {
      throw new Error(expoGoMessage());
    },
    prewarmReaderForCollect: async () => {
      throw new Error(expoGoMessage());
    },
  };
}
