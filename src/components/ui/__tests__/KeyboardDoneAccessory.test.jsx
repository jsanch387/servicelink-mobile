import { screen } from '@testing-library/react-native';
import { renderWithProviders } from '../../../features/home/__tests__/testUtils';
import { KeyboardDoneAccessory } from '../KeyboardDoneAccessory';

describe('KeyboardDoneAccessory', () => {
  it('uses the shared Done key', () => {
    renderWithProviders(<KeyboardDoneAccessory />);
    expect(screen.getByLabelText('Done')).toBeTruthy();
    expect(screen.getByText('Done')).toBeTruthy();
  });
});
