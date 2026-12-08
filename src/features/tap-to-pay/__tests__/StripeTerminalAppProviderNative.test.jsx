import { Text } from 'react-native';
import { render } from '@testing-library/react-native';
import { StripeTerminalAppProviderNative } from '../providers/StripeTerminalAppProviderNative';

jest.mock('@stripe/stripe-terminal-react-native', () => ({
  StripeTerminalProvider: jest.fn(({ children }) => children),
}));

const { StripeTerminalProvider } = require('@stripe/stripe-terminal-react-native');

describe('StripeTerminalAppProviderNative', () => {
  it('renders StripeTerminalProvider with a hardcoded en-US localeConfig', () => {
    render(
      <StripeTerminalAppProviderNative>
        <Text>child</Text>
      </StripeTerminalAppProviderNative>,
    );

    expect(StripeTerminalProvider).toHaveBeenCalledWith(
      expect.objectContaining({
        localeConfig: { type: 'hardcoded', locale: 'en-US' },
      }),
      undefined,
    );
  });
});
