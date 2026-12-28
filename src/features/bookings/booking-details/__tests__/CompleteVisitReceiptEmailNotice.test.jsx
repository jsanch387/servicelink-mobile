import { fireEvent, render, screen } from '@testing-library/react-native';
import { CompleteVisitReceiptEmailNotice } from '../components/CompleteVisitReceiptEmailNotice';
import { getCompleteVisitReceiptContactCopy } from '../constants/completeVisitReceiptEmailCopy';

jest.mock('../../../../theme', () => ({
  useTheme: () => ({
    colors: {
      text: '#111',
      textMuted: '#666',
      cardSurface: '#fff',
      shell: '#f5f5f5',
      border: '#ddd',
    },
    isDark: false,
  }),
  useTypography: () => ({ fontFamily: 'System' }),
}));

describe('CompleteVisitReceiptEmailNotice', () => {
  it('renders notice copy and add contact button', () => {
    const copy = getCompleteVisitReceiptContactCopy();
    render(<CompleteVisitReceiptEmailNotice onPressAddContact={jest.fn()} />);

    expect(screen.getByText(copy.needed)).toBeTruthy();
    expect(screen.getByText(copy.ctaDetail)).toBeTruthy();
    expect(screen.getByText(copy.addLink)).toBeTruthy();
  });

  it('calls onPressAddContact when button is pressed', () => {
    const copy = getCompleteVisitReceiptContactCopy();
    const onPressAddContact = jest.fn();
    render(<CompleteVisitReceiptEmailNotice onPressAddContact={onPressAddContact} />);

    fireEvent.press(screen.getByText(copy.addLink));
    expect(onPressAddContact).toHaveBeenCalledTimes(1);
  });
});
