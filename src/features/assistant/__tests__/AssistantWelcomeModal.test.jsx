import { fireEvent, screen } from '@testing-library/react-native';
import { renderWithProviders } from '../../home/__tests__/testUtils';
import { AssistantWelcomeModal } from '../components/AssistantWelcomeModal';

describe('AssistantWelcomeModal', () => {
  it('walks the three steps and marks seen from Get started', () => {
    const onDismiss = jest.fn();
    renderWithProviders(<AssistantWelcomeModal visible onDismiss={onDismiss} />);

    expect(screen.getByText('Hello, I’m your assistant')).toBeTruthy();
    expect(
      screen.getByText(
        'I’m here to help you grow your business, one customer at a time. Nothing sends without your say-so.',
      ),
    ).toBeTruthy();

    fireEvent.press(screen.getByRole('button', { name: 'Next' }));

    expect(screen.getByText('Here’s how I can help')).toBeTruthy();
    expect(screen.getByText('Request reviews from customers who haven’t left one')).toBeTruthy();
    expect(screen.getByText('Rebook customers who haven’t booked in over 90 days')).toBeTruthy();
    expect(screen.getByText('More ways to follow up, coming soon')).toBeTruthy();

    fireEvent.press(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByText('Hello, I’m your assistant')).toBeTruthy();

    fireEvent.press(screen.getByLabelText('Step 3 of 3'));
    expect(screen.getByText('Ask me about your business')).toBeTruthy();

    fireEvent.press(screen.getByRole('button', { name: 'Get started' }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('marks seen from Skip', () => {
    const onDismiss = jest.fn();
    renderWithProviders(<AssistantWelcomeModal visible onDismiss={onDismiss} />);

    fireEvent.press(screen.getByText('Skip'));

    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});
