import { APP_LANGUAGE_EN, APP_LANGUAGE_ES } from '../constants';
import { i18n } from '../i18n';

describe('common catalog', () => {
  afterEach(async () => {
    await i18n.changeLanguage(APP_LANGUAGE_EN);
  });

  it('has one Done / Cancel / Save / Try again key in English', () => {
    expect(i18n.t('common.done')).toBe('Done');
    expect(i18n.t('common.cancel')).toBe('Cancel');
    expect(i18n.t('common.save')).toBe('Save');
    expect(i18n.t('common.tryAgain')).toBe('Try again');
  });

  it('uses the same keys for Spanish', async () => {
    await i18n.changeLanguage(APP_LANGUAGE_ES);
    expect(i18n.t('common.done')).toBe('Listo');
    expect(i18n.t('common.cancel')).toBe('Cancelar');
    expect(i18n.t('common.save')).toBe('Guardar');
    expect(i18n.t('common.tryAgain')).toBe('Intentar de nuevo');
  });
});
