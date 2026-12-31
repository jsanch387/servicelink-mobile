import { APP_LANGUAGE_EN, APP_LANGUAGE_ES, i18n } from '../../../../i18n';
import { translateInboxSubtitle } from '../translateInboxCopy';

describe('translateInboxSubtitle', () => {
  afterEach(async () => {
    await i18n.changeLanguage(APP_LANGUAGE_EN);
  });

  it('keeps English reminder and for-name lines', () => {
    expect(translateInboxSubtitle('You have an appointment coming up.')).toBe(
      'You have an appointment coming up.',
    );
    expect(translateInboxSubtitle('For Jake')).toBe('For Jake');
  });

  it('translates reminder and for-name lines in Spanish', async () => {
    await i18n.changeLanguage(APP_LANGUAGE_ES);

    expect(translateInboxSubtitle('You have an appointment coming up.')).toBe(
      'Tienes una cita próxima.',
    );
    expect(translateInboxSubtitle('For Jake')).toBe('Para Jake');
    expect(translateInboxSubtitle('From Alex')).toBe('De Alex');
    expect(translateInboxSubtitle('3 jobs · Jake')).toBe('3 trabajos · Jake');
    expect(translateInboxSubtitle('2 quotes are waiting on you.')).toBe(
      '2 cotizaciones te están esperando.',
    );
    expect(translateInboxSubtitle('Schedule a visit for Jake')).toBe(
      'Programa una visita para Jake',
    );
  });

  it('leaves service names and amounts alone', async () => {
    await i18n.changeLanguage(APP_LANGUAGE_ES);
    expect(translateInboxSubtitle('Interior Detail')).toBe('Interior Detail');
    expect(translateInboxSubtitle('Jane Doe · $150.00')).toBe('Jane Doe · $150.00');
  });
});
