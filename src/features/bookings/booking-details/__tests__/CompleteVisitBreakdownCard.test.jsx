import { render, screen } from '@testing-library/react-native';
import { CompleteVisitBreakdownCard } from '../components/CompleteVisitBreakdownCard';

jest.mock('../../../../theme', () => ({
  useTheme: () => ({
    colors: {
      text: '#111',
      textMuted: '#666',
      cardSurface: '#fff',
      border: '#ddd',
      moneyPositive: '#15803d',
      danger: '#ff3b30',
    },
    isDark: false,
  }),
  useTypography: () => ({ fontFamily: 'System' }),
}));

describe('CompleteVisitBreakdownCard', () => {
  it('shows the tip as a line with no remove control', () => {
    render(
      <CompleteVisitBreakdownCard
        adjustments={[]}
        formatUsd={(amount) => `$${amount.toFixed(2)}`}
        lineItems={[{ id: 'job', label: 'Exterior wash', amount: 85 }]}
        tipAmount={12.75}
        total={85}
      />,
    );

    expect(screen.getByText('Tip')).toBeTruthy();
    expect(screen.getByText('$12.75')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Remove tip' })).toBeNull();
  });
});
