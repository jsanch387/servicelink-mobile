import { fireEvent, render, screen } from '@testing-library/react-native';
import { i18n } from '../../../i18n';
import { ThemeProvider, TypographyProvider } from '../../../theme';
import { CreateQuoteSubmittingState } from '../components/create-quote/CreateQuoteSubmittingState';

function renderState(props) {
  return render(
    <ThemeProvider initialScheme="dark">
      <TypographyProvider>
        <CreateQuoteSubmittingState {...props} />
      </TypographyProvider>
    </ThemeProvider>,
  );
}

describe('CreateQuoteSubmittingState', () => {
  it('shows only submission progress while sending', () => {
    renderState({ active: true, error: null, onBackToReview: jest.fn() });

    expect(screen.getByLabelText(i18n.t('quotes.sendingQuote'))).toBeTruthy();
    expect(screen.getByText(i18n.t('quotes.sendingQuote'))).toBeTruthy();
    expect(screen.queryByText(i18n.t('quotes.backToReview'))).toBeNull();
  });

  it('shows a recoverable error that returns to review', () => {
    const onBackToReview = jest.fn();
    renderState({ error: 'Could not send. Try again.', onBackToReview });

    expect(screen.getByText(i18n.t('quotes.couldntSendQuote'))).toBeTruthy();
    expect(screen.getByText('Could not send. Try again.')).toBeTruthy();
    fireEvent.press(screen.getByText(i18n.t('quotes.backToReview')));
    expect(onBackToReview).toHaveBeenCalledTimes(1);
  });
});
