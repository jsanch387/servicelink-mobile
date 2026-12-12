import { collectPlanBillablePrices, planPriceSticker } from '../utils/planPriceDisplay';
import { previewPlanFromForm } from '../utils/previewPlanFromForm';

describe('preview plan from the form', () => {
  it('keeps a one-price subscription as a card the detail screen can open', () => {
    const plan = previewPlanFromForm({
      name: 'Wash club',
      description: 'Included each visit',
      durationHHmm: '01:30',
      pricingMode: 'single',
      priceRows: [{ cadenceKey: 'monthly', priceText: '150' }],
    });

    expect(plan.id.startsWith('local-plan-')).toBe(true);
    expect(plan.name).toBe('Wash club');
    expect(plan.description).toBe('Included each visit');
    expect(plan.visitDurationMinutes).toBe(90);
    expect(plan.priceOptions).toEqual([]);
    expect(planPriceSticker(collectPlanBillablePrices(plan))).toEqual({
      multiple: false,
      prefix: null,
      amount: '$150',
      suffix: '/mo',
    });
  });

  it('keeps named options and shows the lowest price', () => {
    const plan = previewPlanFromForm({
      name: 'Upkeep',
      description: 'Cars and trucks',
      durationHHmm: '01:00',
      pricingMode: 'options',
      options: [
        {
          name: 'Sedan',
          durationHHmm: '01:00',
          prices: [{ cadenceKey: 'monthly', priceText: '100' }],
        },
        {
          name: 'Truck',
          durationHHmm: '02:00',
          prices: [
            { cadenceKey: 'monthly', priceText: '150' },
            { cadenceKey: 'every_2_weeks', priceText: '80' },
          ],
        },
      ],
    });

    expect(plan.priceOptions.map((option) => option.name)).toEqual(['Sedan', 'Truck']);
    expect(plan.priceOptions[1].visitDurationMinutes).toBe(120);
    expect(planPriceSticker(collectPlanBillablePrices(plan)).prefix).toBe('From');
    expect(planPriceSticker(collectPlanBillablePrices(plan)).amount).toBe('$80');
  });

  it('saves only the price mode that is selected', () => {
    const shared = {
      name: 'Wash club',
      description: 'Included each visit',
      durationHHmm: '01:00',
      priceRows: [{ cadenceKey: 'monthly', priceText: '40' }],
      options: [
        {
          name: 'Truck',
          durationHHmm: '02:00',
          prices: [{ cadenceKey: 'monthly', priceText: '150' }],
        },
      ],
    };

    const single = previewPlanFromForm({ ...shared, pricingMode: 'single' });
    expect(single.priceOptions).toEqual([]);
    expect(single.cadenceOptions).toHaveLength(1);
    expect(single.cadenceOptions[0].priceCents).toBe(4000);

    const named = previewPlanFromForm({ ...shared, pricingMode: 'options' });
    expect(named.cadenceOptions).toEqual([]);
    expect(named.priceOptions.map((option) => option.name)).toEqual(['Truck']);
    expect(collectPlanBillablePrices(named).map((row) => row.priceCents)).toEqual([15000]);
  });
});
