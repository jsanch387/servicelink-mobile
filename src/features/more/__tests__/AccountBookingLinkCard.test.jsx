import * as Clipboard from 'expo-clipboard';
import { act, fireEvent, screen } from '@testing-library/react-native';
import { Share } from 'react-native';
import { AccountBookingLinkCard } from '../components/AccountBookingLinkCard';
import { renderWithProviders } from '../../home/__tests__/testUtils';

jest.mock('expo-clipboard', () => ({
  setStringAsync: jest.fn(() => Promise.resolve()),
}));

describe('AccountBookingLinkCard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
    jest.spyOn(Share, 'share').mockResolvedValue({ action: 'sharedAction' });
  });

  afterEach(() => {
    act(() => {
      jest.runAllTimers();
    });
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('copies https url when pressing copy', async () => {
    renderWithProviders(
      <AccountBookingLinkCard
        canEditSlug
        displayLink="myservicelink.app/demo"
        hasSlug
        httpsUrl="https://myservicelink.app/demo"
        onChangeLink={jest.fn()}
      />,
    );

    expect(screen.getByText('myservicelink.app/')).toBeTruthy();
    expect(screen.getByText('demo')).toBeTruthy();

    await act(async () => {
      fireEvent.press(screen.getByRole('button', { name: 'Copy' }));
    });

    expect(Clipboard.setStringAsync).toHaveBeenCalledWith('https://myservicelink.app/demo');
    expect(screen.getByRole('button', { name: 'Copied' })).toBeTruthy();
  });

  it('shares the https url', async () => {
    renderWithProviders(
      <AccountBookingLinkCard
        canEditSlug
        displayLink="myservicelink.app/demo"
        hasSlug
        httpsUrl="https://myservicelink.app/demo"
        onChangeLink={jest.fn()}
      />,
    );

    await act(async () => {
      fireEvent.press(screen.getByRole('button', { name: 'Share' }));
    });

    expect(Share.share).toHaveBeenCalledWith({
      message: 'https://myservicelink.app/demo',
      url: 'https://myservicelink.app/demo',
    });
  });

  it('calls change-link action', () => {
    const onChangeLink = jest.fn();
    renderWithProviders(
      <AccountBookingLinkCard
        canEditSlug
        displayLink="myservicelink.app/demo"
        hasSlug
        httpsUrl="https://myservicelink.app/demo"
        onChangeLink={onChangeLink}
      />,
    );

    fireEvent.press(screen.getByRole('button', { name: 'Edit' }));
    expect(onChangeLink).toHaveBeenCalledTimes(1);
  });
});
