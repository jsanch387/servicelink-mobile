import { Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { render, waitFor } from '@testing-library/react-native';
import { APP_LANGUAGE_ES, APP_LANGUAGE_STORAGE_KEY } from '../../../i18n/constants';
import { StripeTerminalAppProviderNative } from '../providers/StripeTerminalAppProviderNative';

jest.mock('@stripe/stripe-terminal-react-native', () => ({
  StripeTerminalProvider: jest.fn(({ children }) => children),
}));

const { StripeTerminalProvider } = require('@stripe/stripe-terminal-react-native');

describe('StripeTerminalAppProviderNative', () => {
  beforeEach(async () => {
    StripeTerminalProvider.mockClear();
    await AsyncStorage.clear();
  });

  it('renders StripeTerminalProvider with a hardcoded en-US localeConfig', async () => {
    render(
      <StripeTerminalAppProviderNative>
        <Text>child</Text>
      </StripeTerminalAppProviderNative>,
    );

    await waitFor(() => {
      expect(StripeTerminalProvider).toHaveBeenCalled();
    });

    expect(StripeTerminalProvider).toHaveBeenCalledWith(
      expect.objectContaining({
        localeConfig: { type: 'hardcoded', locale: 'en-US' },
      }),
      undefined,
    );
  });

  it('uses Latin American Spanish when the stored app language is Spanish', async () => {
    await AsyncStorage.setItem(APP_LANGUAGE_STORAGE_KEY, APP_LANGUAGE_ES);

    render(
      <StripeTerminalAppProviderNative>
        <Text>child</Text>
      </StripeTerminalAppProviderNative>,
    );

    await waitFor(() => {
      expect(StripeTerminalProvider).toHaveBeenCalledWith(
        expect.objectContaining({
          localeConfig: { type: 'hardcoded', locale: 'es-419' },
        }),
        undefined,
      );
    });
  });
});
