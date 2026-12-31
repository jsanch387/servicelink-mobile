import { useCallback, useEffect, useState } from 'react';
import { StripeTerminalProvider } from '@stripe/stripe-terminal-react-native';
import { APP_LANGUAGE_SWITCH_ENABLED } from '../../../i18n/constants';
import { loadStoredAppLanguage } from '../../../i18n/languageStorage';
import { resolveAppLanguage } from '../../../i18n/resolveAppLanguage';
import { stripeTerminalLocale } from '../../../i18n/stripeTerminalLocale';
import { fetchTapToPayConnectionTokenFromRegistry } from '../terminal/tapToPayConnectionTokenRegistry';

/**
 * Native-only Stripe Terminal provider (dev client / store builds).
 *
 * Terminal localizes API error strings at SDK init and does not pick up a later
 * language change in this session. Wait for the stored app language so Spanish
 * owners are not stuck with English errors until the next cold start.
 *
 * Incoming Stripe/Apple errors are still matched on English tokens plus a few
 * Spanish phrases; codes (CANCELED, TIMEOUT) stay locale-independent.
 *
 * @param {{ children: import('react').ReactNode }} props
 */
export function StripeTerminalAppProviderNative({ children }) {
  const tokenProvider = useCallback(async () => {
    return fetchTapToPayConnectionTokenFromRegistry();
  }, []);
  const [locale, setLocale] = useState(() =>
    APP_LANGUAGE_SWITCH_ENABLED ? null : stripeTerminalLocale('en'),
  );

  useEffect(() => {
    if (!APP_LANGUAGE_SWITCH_ENABLED) {
      return undefined;
    }
    let cancelled = false;
    void loadStoredAppLanguage().then((storedLanguage) => {
      if (cancelled) {
        return;
      }
      const language = resolveAppLanguage({ storedLanguage, switchEnabled: true });
      setLocale(stripeTerminalLocale(language));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!locale) {
    return children;
  }

  return (
    <StripeTerminalProvider
      logLevel="warning"
      tokenProvider={tokenProvider}
      localeConfig={{ type: 'hardcoded', locale }}
    >
      {children}
    </StripeTerminalProvider>
  );
}
