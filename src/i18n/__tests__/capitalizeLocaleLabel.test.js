import { capitalizeLocaleLabel } from '../capitalizeLocaleLabel';

describe('capitalizeLocaleLabel', () => {
  it('capitalizes a Spanish month title', () => {
    expect(capitalizeLocaleLabel('diciembre de 2026', 'es-MX')).toBe('Diciembre de 2026');
  });

  it('leaves an English month title unchanged', () => {
    expect(capitalizeLocaleLabel('December 2026', 'en-US')).toBe('December 2026');
  });
});
