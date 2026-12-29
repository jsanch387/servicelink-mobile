jest.mock('expo-modules-core', () => ({
  requireNativeModule: jest.fn(),
}));

describe('startJobTimerNative', () => {
  const start = jest.fn(async () => true);

  beforeEach(async () => {
    start.mockClear();
    jest.resetModules();
    const { requireNativeModule } = require('expo-modules-core');
    requireNativeModule.mockReturnValue({
      isAvailable: () => true,
      start,
      stop: jest.fn(async () => true),
    });
    const { i18n } = require('../../../i18n');
    const { APP_LANGUAGE_ES } = require('../../../i18n/constants');
    await i18n.changeLanguage(APP_LANGUAGE_ES);
  });

  it('passes localized Live Activity chrome into the native module', async () => {
    const { startJobTimerNative } = require('../job-timer/jobTimerNative');
    await startJobTimerNative({
      customerName: 'Ana',
      serviceName: 'Lavado',
      startedAtMs: 1_700_000_000_000,
    });

    expect(start).toHaveBeenCalledWith('Ana', 'Lavado', 1_700_000_000_000, 'En el trabajo');
  });
});
