import { screen } from '@testing-library/react-native';
import { renderWithProviders } from '../../../features/home/__tests__/testUtils';
import { APP_LANGUAGE_EN, APP_LANGUAGE_ES, i18n } from '../../../i18n';
import { ServicePathChooser } from '../ServicePathChooser';

describe('ServicePathChooser', () => {
  afterEach(async () => {
    await i18n.changeLanguage(APP_LANGUAGE_EN);
  });

  it('shows English path cards', () => {
    renderWithProviders(
      <ServicePathChooser onChooseCustomJob={() => {}} onChooseServices={() => {}} />,
    );

    expect(screen.getByText('Your services')).toBeTruthy();
    expect(screen.getByText('Choose something you already offer.')).toBeTruthy();
    expect(screen.getByText('Custom job')).toBeTruthy();
    expect(screen.getByText('Name the work and set your own price.')).toBeTruthy();
  });

  it('shows Spanish path cards', async () => {
    await i18n.changeLanguage(APP_LANGUAGE_ES);
    renderWithProviders(
      <ServicePathChooser onChooseCustomJob={() => {}} onChooseServices={() => {}} />,
    );

    expect(screen.getByText('Tus servicios')).toBeTruthy();
    expect(screen.getByText('Elige algo que ya ofreces.')).toBeTruthy();
    expect(screen.getByText('Trabajo personalizado')).toBeTruthy();
    expect(screen.getByText('Ponle nombre al trabajo y define tu precio.')).toBeTruthy();
  });
});
