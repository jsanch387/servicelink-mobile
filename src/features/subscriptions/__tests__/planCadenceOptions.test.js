import { PLAN_CADENCE_PRESETS, cadenceKeyFromParts } from '../constants/planCadence';
import {
  buildMembershipPlanCreateBody,
  buildMembershipPlanEditBody,
  buildMembershipPlanWriteBody,
} from '../utils/buildMembershipPlanWriteBody';

describe('plan cadence options', () => {
  it('offers every 3 months and every 6 months', () => {
    expect(PLAN_CADENCE_PRESETS.map((preset) => preset.key)).toEqual([
      'every_1_week',
      'every_2_weeks',
      'monthly',
      'every_3_months',
      'every_6_months',
    ]);
    expect(cadenceKeyFromParts(3, 'month')).toBe('every_3_months');
    expect(cadenceKeyFromParts(6, 'month')).toBe('every_6_months');
  });

  it('writes 3-month and 6-month prices as month cadence options', () => {
    expect(
      buildMembershipPlanWriteBody({
        name: 'Exterior Wash',
        visitDurationMinutes: 60,
        offeredSchedules: [
          { count: 3, interval: 'month', priceCents: 15000 },
          { count: 6, interval: 'month', priceCents: 24000 },
        ],
      }),
    ).toMatchObject({
      name: 'Exterior Wash',
      visitDurationMinutes: 60,
      cadenceOptions: [
        { intervalUnit: 'month', intervalCount: 3, priceCents: 15000 },
        { intervalUnit: 'month', intervalCount: 6, priceCents: 24000 },
      ],
    });
    expect(
      buildMembershipPlanWriteBody({
        name: 'Exterior Wash',
        visitDurationMinutes: 60,
        offeredSchedules: [{ count: 1, interval: 'month', priceCents: 8900 }],
      }).priceOptions,
    ).toBeUndefined();
  });

  it('writes named prices and ignores the one-price list', () => {
    expect(
      buildMembershipPlanWriteBody({
        name: 'Maintenance',
        description: 'Choose a size.',
        pricingMode: 'options',
        visitDurationMinutes: 60,
        offeredSchedules: [{ count: 1, interval: 'month', priceCents: 100 }],
        priceOptions: [
          {
            id: '00000000-0000-4000-8000-000000000001',
            name: 'Small car',
            visitDurationMinutes: 60,
            prices: [
              { intervalUnit: 'week', intervalCount: 2, priceCents: 7000 },
              { intervalUnit: 'month', intervalCount: 1, priceCents: 10000 },
            ],
          },
          {
            name: 'Truck',
            visitDurationMinutes: 120,
            prices: [{ intervalUnit: 'month', intervalCount: 1, priceCents: 15000 }],
          },
        ],
      }),
    ).toEqual({
      name: 'Maintenance',
      description: 'Choose a size.',
      visitDurationMinutes: 60,
      priceOptions: [
        {
          id: '00000000-0000-4000-8000-000000000001',
          name: 'Small car',
          visitDurationMinutes: 60,
          prices: [
            { intervalUnit: 'week', intervalCount: 2, priceCents: 7000 },
            { intervalUnit: 'month', intervalCount: 1, priceCents: 10000 },
          ],
        },
        {
          name: 'Truck',
          visitDurationMinutes: 120,
          prices: [{ intervalUnit: 'month', intervalCount: 1, priceCents: 15000 }],
        },
      ],
    });
  });

  it('edit keeps an existing option id and omits the shop id', () => {
    expect(
      buildMembershipPlanEditBody({
        name: 'Maintenance',
        description: 'Choose a size.',
        pricingMode: 'options',
        priceOptions: [
          {
            id: '00000000-0000-4000-8000-000000000001',
            name: 'Small car',
            visitDurationMinutes: 60,
            prices: [{ intervalUnit: 'month', intervalCount: 1, priceCents: 10000 }],
          },
          {
            name: 'Truck',
            visitDurationMinutes: 120,
            prices: [{ intervalUnit: 'month', intervalCount: 1, priceCents: 15000 }],
          },
        ],
      }),
    ).toEqual({
      name: 'Maintenance',
      description: 'Choose a size.',
      visitDurationMinutes: 60,
      priceOptions: [
        {
          id: '00000000-0000-4000-8000-000000000001',
          name: 'Small car',
          visitDurationMinutes: 60,
          prices: [{ intervalUnit: 'month', intervalCount: 1, priceCents: 10000 }],
        },
        {
          name: 'Truck',
          visitDurationMinutes: 120,
          prices: [{ intervalUnit: 'month', intervalCount: 1, priceCents: 15000 }],
        },
      ],
    });
  });

  it('create omits the shop id and any option ids', () => {
    expect(
      buildMembershipPlanCreateBody({
        name: 'Maintenance',
        description: 'Choose a size.',
        pricingMode: 'options',
        priceOptions: [
          {
            id: '00000000-0000-4000-8000-000000000001',
            name: 'Small car',
            visitDurationMinutes: 60,
            prices: [{ intervalUnit: 'month', intervalCount: 1, priceCents: 10000 }],
          },
        ],
      }),
    ).toEqual({
      name: 'Maintenance',
      description: 'Choose a size.',
      visitDurationMinutes: 60,
      priceOptions: [
        {
          name: 'Small car',
          visitDurationMinutes: 60,
          prices: [{ intervalUnit: 'month', intervalCount: 1, priceCents: 10000 }],
        },
      ],
    });
  });
});
