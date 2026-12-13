import {
  mapMembershipPlan,
  mapMembershipSubscriber,
  mapPlanPriceRow,
} from '../utils/mapMembershipModels';
import {
  collectPlanBillablePrices,
  formatCadencePriceSuffix,
  formatPlanScheduleLabel,
  planPriceSticker,
} from '../utils/planPriceDisplay';
import { priceOptionDraftIssue } from '../utils/planPriceOptionsDraft';
import {
  mapSubscriptionDetailModel,
  mapSubscriptionListCard,
} from '../utils/subscriptionPresentation';

describe('plan price display', () => {
  it('uses the cadence suffix for one price and From for several', () => {
    expect(formatCadencePriceSuffix(1, 'week')).toBe('/wk');
    expect(formatCadencePriceSuffix(2, 'week')).toBe('/2wk');
    expect(formatCadencePriceSuffix(1, 'month')).toBe('/mo');
    expect(formatCadencePriceSuffix(3, 'month')).toBe('/3mo');
    expect(formatCadencePriceSuffix(6, 'month')).toBe('/6mo');
    expect(formatPlanScheduleLabel(2, 'week')).toBe('Every 2 weeks');

    expect(planPriceSticker([{ priceCents: 15000, count: 3, interval: 'month' }])).toEqual({
      multiple: false,
      prefix: null,
      amount: '$150',
      suffix: '/3mo',
    });

    expect(
      planPriceSticker([
        { priceCents: 15000, count: 1, interval: 'month' },
        { priceCents: 7000, count: 2, interval: 'week' },
      ]),
    ).toEqual({
      multiple: true,
      prefix: 'From',
      amount: '$70',
      suffix: '',
    });
  });

  it('groups named prices and keeps a one-price plan on cadence options', () => {
    const named = mapMembershipPlan(
      { id: 'plan-1', name: 'Maintenance', visit_duration_minutes: 60 },
      [
        mapPlanPriceRow({
          id: 'price-small',
          interval_unit: 'week',
          interval_count: 2,
          price_cents: 7000,
          price_option_id: 'opt-small',
        }),
        mapPlanPriceRow({
          id: 'price-truck',
          interval_unit: 'month',
          interval_count: 1,
          price_cents: 15000,
          price_option_id: 'opt-truck',
        }),
      ],
      0,
      [
        { id: 'opt-truck', name: 'Truck', visit_duration_minutes: 120, sort_order: 1 },
        { id: 'opt-small', name: 'Small car', visit_duration_minutes: 60, sort_order: 0 },
      ],
    );

    expect(named.cadenceOptions).toEqual([]);
    expect(named.priceOptions.map((option) => option.name)).toEqual(['Small car', 'Truck']);
    expect(named.priceOptions[0].prices[0].priceCents).toBe(7000);
    expect(named.priceOptions[1].visitDurationMinutes).toBe(120);
    expect(collectPlanBillablePrices(named)).toHaveLength(2);
    expect(planPriceSticker(collectPlanBillablePrices(named)).prefix).toBe('From');

    const single = mapMembershipPlan(
      { id: 'plan-2', name: 'Wash', visit_duration_minutes: 60 },
      [
        mapPlanPriceRow({
          id: 'price-month',
          interval_unit: 'month',
          interval_count: 1,
          price_cents: 10000,
        }),
      ],
      0,
    );
    expect(single.priceOptions).toEqual([]);
    expect(single.cadenceOptions).toHaveLength(1);
    expect(planPriceSticker(collectPlanBillablePrices(single)).suffix).toBe('/mo');
  });

  it('shows the chosen option and uses that visit length', () => {
    const named = mapMembershipSubscriber({
      row: {
        id: 'mem-1',
        plan_id: 'plan-1',
        status: 'active',
        amount_cents: 15000,
        interval_unit: 'month',
        interval_count: 1,
      },
      plan: { id: 'plan-1', name: 'Detail Club', visit_duration_minutes: 60 },
      priceOption: { id: 'opt-truck', name: 'Truck', visit_duration_minutes: 120 },
    });
    expect(named.priceOptionName).toBe('Truck');
    expect(named.visitDurationMinutes).toBe(120);
    expect(named.cadenceLabel).toBe('Monthly');
    expect(mapSubscriptionListCard(named).planName).toBe('Detail Club');
    const detail = mapSubscriptionDetailModel(named);
    expect(detail.planName).toBe('Detail Club · Truck');
    expect(detail.planTitle).toBe('Detail Club');
    expect(detail.priceOptionName).toBe('Truck');
    expect(detail.scheduleLabel).toBe('Monthly');
    expect(detail.visitDurationMinutes).toBe(120);

    const single = mapMembershipSubscriber({
      row: {
        id: 'mem-2',
        plan_id: 'plan-2',
        status: 'active',
        amount_cents: 8900,
        interval_unit: 'month',
        interval_count: 1,
      },
      plan: { id: 'plan-2', name: 'Exterior Wash', visit_duration_minutes: 60 },
    });
    expect(single.priceOptionName).toBe('');
    expect(single.visitDurationMinutes).toBe(60);
    expect(mapSubscriptionListCard(single).planName).toBe('Exterior Wash');
    expect(mapSubscriptionDetailModel(single).visitDurationMinutes).toBe(60);
  });

  it('rejects a repeated option name', () => {
    const existing = [{ key: 'a', name: 'Truck' }];
    expect(
      priceOptionDraftIssue(
        {
          key: 'b',
          name: 'truck',
          durationHHmm: '01:00',
          schedules: [{ count: 1, interval: 'month', priceText: '150' }],
        },
        existing,
      )?.message,
    ).toBe('truck is already an option.');
  });
});
