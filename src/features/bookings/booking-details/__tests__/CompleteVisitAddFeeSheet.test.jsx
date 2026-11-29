import { fireEvent, screen } from '@testing-library/react-native';
import { renderWithProviders } from '../../../home/__tests__/testUtils';
import { CompleteVisitAddFeeSheet } from '../components/CompleteVisitAddFeeSheet';

describe('CompleteVisitAddFeeSheet', () => {
  it('keeps the sheet open and shows the tip that was added', () => {
    const onTipChange = jest.fn();
    const onClose = jest.fn();
    renderWithProviders(
      <CompleteVisitAddFeeSheet
        amountDue={80}
        onAdd={() => {}}
        onClose={onClose}
        onTipChange={onTipChange}
      />,
    );

    fireEvent.press(screen.getByRole('tab', { name: 'Tip' }));
    fireEvent.press(screen.getByRole('button', { name: '15 percent, $12.00' }));
    fireEvent.press(screen.getByRole('button', { name: 'Add tip' }));

    expect(onTipChange).toHaveBeenCalledWith(1200);
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByText('Fee, discount, or tip')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Remove Tip' })).toBeTruthy();
  });

  it('shows an existing tip so it can be removed', () => {
    renderWithProviders(
      <CompleteVisitAddFeeSheet
        amountDue={80}
        tipCents={1200}
        onAdd={() => {}}
        onClose={() => {}}
        onTipChange={() => {}}
      />,
    );

    fireEvent.press(screen.getByRole('tab', { name: 'Tip' }));
    expect(screen.getByRole('button', { name: 'Remove Tip' })).toBeTruthy();
  });
});
