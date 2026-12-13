import { buildMembershipPlanWriteBody } from '../utils/buildMembershipPlanWriteBody';
import {
  emptyPriceRow,
  formatVisitLengthLabel,
  offersFromPriceRows,
  optionDraftToWrite,
  optionPriceSummary,
  optionSheetBlockReason,
  priceRowsFromSchedules,
  subscriptionFormBlockReason,
} from '../utils/planFormDraft';

describe('subscription form draft', () => {
  it('starts a one-price plan on monthly and ignores a blank extra row', () => {
    expect(emptyPriceRow().cadenceKey).toBe('monthly');
    expect(
      offersFromPriceRows([
        { cadenceKey: 'monthly', priceText: '100' },
        { cadenceKey: 'every_1_week', priceText: '' },
      ]),
    ).toEqual([{ count: 1, interval: 'month', priceCents: 10000 }]);
  });

  it('keeps the last amount when two rows share a schedule', () => {
    expect(
      offersFromPriceRows([
        { cadenceKey: 'monthly', priceText: '10' },
        { cadenceKey: 'monthly', priceText: '20' },
      ]),
    ).toEqual([{ count: 1, interval: 'month', priceCents: 2000 }]);
  });

  it('loads saved schedules and drops a schedule the form cannot show', () => {
    const rows = priceRowsFromSchedules([
      { count: 2, interval: 'week', priceCents: 8000 },
      { cadenceKey: 'not-a-schedule', priceText: '12' },
    ]);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ cadenceKey: 'every_2_weeks', priceText: '80' });
  });

  it('says what is missing before the plan can be saved', () => {
    expect(subscriptionFormBlockReason({ name: '  ', pricingMode: 'single', priceRows: [] })).toBe(
      'Add a name to continue.',
    );
    expect(
      subscriptionFormBlockReason({
        name: 'Wash',
        description: ' ',
        pricingMode: 'single',
        priceRows: [{ cadenceKey: 'monthly', priceText: '40' }],
      }),
    ).toBe('Add a description to continue.');
    expect(
      subscriptionFormBlockReason({
        name: 'Wash',
        description: 'Included each visit',
        priceRows: [{ cadenceKey: 'monthly', priceText: '40' }],
      }),
    ).toBe('Choose how customers pay.');
    expect(
      subscriptionFormBlockReason({
        name: 'Wash',
        description: 'Included each visit',
        pricingMode: 'single',
        priceRows: [{ cadenceKey: 'monthly', priceText: '' }],
      }),
    ).toBe('Add a price to continue.');
    expect(
      subscriptionFormBlockReason({
        name: 'Wash',
        description: 'Included each visit',
        pricingMode: 'single',
        priceRows: [{ cadenceKey: 'every_2_months', priceText: '40' }],
      }),
    ).toBe('That schedule is not available.');
    expect(
      subscriptionFormBlockReason({
        name: 'Wash',
        description: 'Included each visit',
        pricingMode: 'options',
        options: [
          { name: '', durationHHmm: '01:00', prices: [{ cadenceKey: 'monthly', priceText: '' }] },
        ],
      }),
    ).toBe('Add an option to continue.');
    expect(
      subscriptionFormBlockReason({
        name: 'Wash',
        description: 'Included each visit',
        pricingMode: 'options',
        options: [
          {
            name: 'Truck',
            durationHHmm: '01:00',
            prices: [{ cadenceKey: 'monthly', priceText: '150' }],
          },
          { name: '', durationHHmm: '01:00', prices: [{ cadenceKey: 'monthly', priceText: '' }] },
        ],
      }),
    ).toBeNull();
    expect(
      subscriptionFormBlockReason({
        name: 'Wash',
        description: 'Included each visit',
        pricingMode: 'options',
        options: [
          {
            name: 'Truck',
            durationHHmm: '01:00',
            prices: [{ cadenceKey: 'monthly', priceText: '' }],
          },
        ],
      }),
    ).toBe('Add a price for Truck.');
    expect(
      subscriptionFormBlockReason({
        name: 'Wash',
        description: 'Included each visit',
        pricingMode: 'options',
        options: [
          {
            name: 'Truck',
            durationHHmm: '01:00',
            prices: [{ cadenceKey: 'monthly', priceText: '150' }],
          },
          {
            name: 'truck',
            durationHHmm: '01:30',
            prices: [{ cadenceKey: 'every_2_weeks', priceText: '80' }],
          },
        ],
      }),
    ).toBe('truck is already used.');
  });

  it('writes one price or named prices in the shape the API expects', () => {
    const single = buildMembershipPlanWriteBody({
      name: 'Wash',
      description: '',
      pricingMode: 'single',
      visitDurationMinutes: 60,
      offeredSchedules: offersFromPriceRows([
        { cadenceKey: 'monthly', priceText: '100' },
        { cadenceKey: 'every_1_week', priceText: ' ' },
      ]),
      priceOptions: [],
    });
    expect(single.cadenceOptions).toEqual([
      { intervalUnit: 'month', intervalCount: 1, priceCents: 10000 },
    ]);
    expect(single.priceOptions).toBeUndefined();

    const named = buildMembershipPlanWriteBody({
      name: 'Maintenance',
      description: '',
      pricingMode: 'options',
      visitDurationMinutes: 90,
      offeredSchedules: [],
      priceOptions: [
        optionDraftToWrite({
          id: '00000000-0000-4000-8000-000000000001',
          name: 'Small car',
          durationHHmm: '01:00',
          prices: [
            { cadenceKey: 'monthly', priceText: '100' },
            { cadenceKey: 'every_2_weeks', priceText: '70' },
          ],
        }),
        optionDraftToWrite({
          name: '  ',
          durationHHmm: '01:00',
          prices: [{ cadenceKey: 'monthly', priceText: '150' }],
        }),
      ].filter(Boolean),
    });
    expect(named.cadenceOptions).toBeUndefined();
    expect(named.visitDurationMinutes).toBe(60);
    expect(formatVisitLengthLabel('01:00')).toBe('1 hr');
    expect(formatVisitLengthLabel('01:30')).toBe('1.5 hrs');
    expect(formatVisitLengthLabel('03:00')).toBe('3 hrs');
    expect(optionPriceSummary([{ cadenceKey: 'monthly', priceText: '125' }])).toEqual({
      prefix: null,
      amount: '$125',
      detail: 'Monthly',
    });
    expect(
      optionPriceSummary([
        { cadenceKey: 'every_2_weeks', priceText: '60' },
        { cadenceKey: 'monthly', priceText: '100' },
      ]),
    ).toEqual({ prefix: 'From', amount: '$60', detail: '2 schedules' });
    expect(
      optionSheetBlockReason(
        { key: 'a', name: 'Truck', prices: [{ cadenceKey: 'monthly', priceText: '80' }] },
        [{ key: 'b', name: 'truck' }],
      ),
    ).toBe('Truck is already used.');

    expect(named.priceOptions).toEqual([
      {
        id: '00000000-0000-4000-8000-000000000001',
        name: 'Small car',
        visitDurationMinutes: 60,
        prices: [
          { intervalUnit: 'month', intervalCount: 1, priceCents: 10000 },
          { intervalUnit: 'week', intervalCount: 2, priceCents: 7000 },
        ],
      },
    ]);
  });
});
