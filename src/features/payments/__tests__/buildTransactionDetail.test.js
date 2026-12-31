import { APP_LANGUAGE_EN, APP_LANGUAGE_ES, i18n } from '../../../i18n';
import { buildTransactionDetail, visitLinesFromBooking } from '../utils/buildTransactionDetail';

const payment = {
  id: 'txn_1',
  tone: 'in',
  title: 'Lights',
  subtitle: 'Jordan Lee · Tap to pay',
  amountLabel: '+$38.54',
  dateLabel: 'Aug 24',
  feeLabel: 'Fee $1.46',
  methodLabel: 'Tap to pay',
  serviceName: 'Lights',
  statusLabel: 'Paid',
};

describe('buildTransactionDetail', () => {
  afterEach(async () => {
    await i18n.changeLanguage(APP_LANGUAGE_EN);
  });

  it('leads with the customer and keeps how they paid, the fee, and the service', () => {
    const detail = buildTransactionDetail(payment);

    expect(detail.heroAmount).toBe('$38.54');
    expect(detail.caption).toBe('Jordan Lee');
    expect(detail.rows).toEqual([
      { label: 'Paid with', value: 'Tap to pay' },
      { label: 'Date', value: 'Aug 24' },
      { label: 'Stripe fees', value: '-$1.46' },
      { label: 'You receive', value: '$37.08' },
    ]);
    expect(detail.services).toEqual([{ name: 'Lights', addOns: [] }]);
  });

  it('lists every service from the booking', () => {
    const lines = visitLinesFromBooking({
      job_details: [
        { serviceName: 'Exterior wash — SUV', selectedAddOns: [{ name: 'Ceramic coating' }] },
        { serviceName: 'Interior detail', selectedAddOns: [] },
      ],
    });

    expect(buildTransactionDetail(payment, lines).services).toEqual([
      { name: 'Exterior wash', addOns: ['Ceramic coating'] },
      { name: 'Interior detail', addOns: [] },
    ]);
  });

  it('uses Paid out for a payout and skips services', () => {
    const detail = buildTransactionDetail({
      kind: 'payout',
      tone: 'payout',
      title: 'Payout',
      subtitle: '',
      amountLabel: '$84.71',
      dateLabel: 'Nov 18, 2026',
      statusLabel: 'Arrived',
      feeLabel: null,
    });

    expect(detail.caption).toBe('Payout');
    expect(detail.rows.map((row) => row.label)).toEqual(['Date', 'Status', 'Paid out']);
    expect(detail.services).toEqual([]);
  });

  it('translates payout status on the receipt in Spanish', async () => {
    await i18n.changeLanguage(APP_LANGUAGE_ES);
    const detail = buildTransactionDetail({
      kind: 'payout',
      tone: 'payout',
      title: 'Payout',
      subtitle: '',
      amountLabel: '$84.71',
      dateLabel: 'Nov 18, 2026',
      statusLabel: 'Arrived',
      feeLabel: null,
    });

    expect(detail.rows).toEqual(expect.arrayContaining([{ label: 'Estado', value: 'Llegó' }]));
  });
});
