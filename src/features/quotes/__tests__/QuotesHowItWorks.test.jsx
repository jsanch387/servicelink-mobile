import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { renderWithProviders } from '../../home/__tests__/testUtils';
import { QuotesHowItWorks } from '../components/QuotesHowItWorks';
import { getQuotesHowItWorksCopy } from '../constants/quotesHowItWorksCopy';

describe('QuotesHowItWorks', () => {
  it('opens and closes the quotes explainer', async () => {
    renderWithProviders(<QuotesHowItWorks />);
    const copy = getQuotesHowItWorksCopy();

    fireEvent.press(screen.getByRole('button', { name: copy.linkLabel }));
    expect(screen.getByText(copy.title)).toBeTruthy();

    fireEvent.press(screen.getByRole('button', { name: copy.dismissLabel }));
    await waitFor(() => expect(screen.queryByText(copy.title)).toBeNull());
  });
});
