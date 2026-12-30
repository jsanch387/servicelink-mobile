import { APP_LANGUAGE_EN, APP_LANGUAGE_ES, i18n } from '../../../i18n';
import { presentPaymentsTransactionRow } from '../utils/presentPaymentsTransactionRow';

describe('presentPaymentsTransactionRow', () => {
  afterEach(async () => {
    await i18n.changeLanguage(APP_LANGUAGE_EN);
  });

  it('puts the service on the row and keeps the customer for the receipt', () => {
    expect(
      presentPaymentsTransactionRow({
        title: 'Lights',
        extraCount: 0,
        subtitle: 'Jordan Lee · Tap to pay',
        statusLabel: 'Paid',
      }),
    ).toEqual({
      primary: 'Lights',
      extraLabel: '',
      subtitle: 'Tap to pay',
      customer: 'Jordan Lee',
    });
  });

  it('adds smaller +N more from extraCount', () => {
    expect(
      presentPaymentsTransactionRow({
        title: 'Signature Shine',
        extraCount: 1,
        subtitle: 'Jordan Lee · Card',
        statusLabel: 'Paid',
      }),
    ).toEqual({
      primary: 'Signature Shine',
      extraLabel: '+1 more',
      subtitle: 'Card',
      customer: 'Jordan Lee',
    });
  });

  it('still hides Mixed jobs / Double jobs if they appear', () => {
    expect(
      presentPaymentsTransactionRow({
        title: 'Double jobs',
        extraCount: 1,
        subtitle: 'Pat · Tap to pay',
      }),
    ).toEqual({
      primary: '',
      extraLabel: '+1 more',
      subtitle: 'Tap to pay',
      customer: 'Pat',
    });
  });

  it('uses the first service name instead of Mixed jobs', () => {
    expect(
      presentPaymentsTransactionRow({
        title: 'Mixed jobs',
        extraCount: 1,
        serviceName: 'Signature Shine — SUV',
        subtitle: 'Jordan Lee · Card',
      }),
    ).toEqual({
      primary: 'Signature Shine',
      extraLabel: '+1 more',
      subtitle: 'Card',
      customer: 'Jordan Lee',
    });
  });

  it('does not paint leftover jobs from Mixed job jobs', () => {
    expect(
      presentPaymentsTransactionRow({
        title: 'Mixed job jobs',
        extraCount: 1,
        serviceName: 'Signature Shine',
        subtitle: 'Jordan Lee · Card',
      }),
    ).toEqual({
      primary: 'Signature Shine',
      extraLabel: '+1 more',
      subtitle: 'Card',
      customer: 'Jordan Lee',
    });
  });

  it('drops card last four and uses methodLabel when needed', () => {
    expect(
      presentPaymentsTransactionRow({
        title: 'Lights',
        extraCount: 0,
        subtitle: 'Jordan Lee · Visa •••• 4242',
        methodLabel: 'Card',
      }),
    ).toEqual({
      primary: 'Lights',
      extraLabel: '',
      subtitle: 'Card',
      customer: 'Jordan Lee',
    });
  });

  it('does not paint a leading · when the customer is missing', () => {
    expect(
      presentPaymentsTransactionRow({
        title: 'Lights',
        extraCount: 0,
        subtitle: ' · Tap to pay',
        methodLabel: 'Tap to pay',
      }),
    ).toEqual({
      primary: 'Lights',
      extraLabel: '',
      subtitle: 'Tap to pay',
      customer: '',
    });
  });

  it('does not treat a method-only subtitle as a customer name', () => {
    expect(
      presentPaymentsTransactionRow({
        title: 'Wax',
        extraCount: 0,
        subtitle: 'Cash',
      }),
    ).toEqual({
      primary: 'Wax',
      extraLabel: '',
      subtitle: 'Cash',
      customer: '',
    });
  });

  it('drops placeholder names such as Walk-up or Customer', () => {
    expect(
      presentPaymentsTransactionRow({
        title: 'Interior',
        extraCount: 0,
        subtitle: 'Walk-up · Payment link',
      }),
    ).toEqual({
      primary: 'Interior',
      extraLabel: '',
      subtitle: 'Payment link',
      customer: '',
    });
  });

  it('shows how they paid when the customer is missing', () => {
    expect(
      presentPaymentsTransactionRow({
        title: 'Lights',
        extraCount: 0,
        subtitle: '',
        methodLabel: 'Card',
        statusLabel: 'Refunded',
      }),
    ).toEqual({
      primary: 'Lights',
      extraLabel: '',
      subtitle: 'Card',
      customer: '',
    });
  });

  it('makes payouts title + status', () => {
    expect(
      presentPaymentsTransactionRow({
        kind: 'payout',
        source: 'payout',
        tone: 'payout',
        title: 'Payout',
        subtitle: '',
        statusLabel: 'Arrived',
        extraCount: 0,
      }),
    ).toEqual({
      primary: 'Payout',
      extraLabel: '',
      subtitle: 'Arrived',
      customer: '',
    });
  });

  it('translates method and payout status labels in Spanish', async () => {
    await i18n.changeLanguage(APP_LANGUAGE_ES);

    expect(
      presentPaymentsTransactionRow({
        title: 'Lights',
        extraCount: 0,
        subtitle: 'Jordan Lee · Card',
        statusLabel: 'Paid',
      }).subtitle,
    ).toBe('Tarjeta');
    expect(
      presentPaymentsTransactionRow({
        title: 'Wax',
        extraCount: 0,
        subtitle: 'Cash',
      }).subtitle,
    ).toBe('Efectivo');
    expect(
      presentPaymentsTransactionRow({
        kind: 'payout',
        source: 'payout',
        tone: 'payout',
        title: 'Payout',
        subtitle: '',
        statusLabel: 'Arrived',
        extraCount: 0,
      }).subtitle,
    ).toBe('Llegó');
  });
});
