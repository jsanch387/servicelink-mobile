import { fireEvent, screen } from '@testing-library/react-native';
import { renderWithProviders } from '../../home/__tests__/testUtils';
import { APP_LANGUAGE_EN, APP_LANGUAGE_ES } from '../../../i18n';
import { LanguagePickerSheet } from '../components/LanguagePickerSheet';

describe('LanguagePickerSheet', () => {
  it('shows stacked English and Español options and selects Español', () => {
    const onSelect = jest.fn();

    renderWithProviders(
      <LanguagePickerSheet
        language={APP_LANGUAGE_EN}
        visible
        onRequestClose={jest.fn()}
        onSelect={onSelect}
      />,
    );

    expect(screen.getByText('Choose language')).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'English' })).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Español' })).toBeTruthy();

    fireEvent.press(screen.getByRole('radio', { name: 'Español' }));
    expect(onSelect).toHaveBeenCalledWith(APP_LANGUAGE_ES);
  });
});
