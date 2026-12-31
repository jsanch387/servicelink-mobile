import { isShopBooking } from '../isShopBooking';

describe('isShopBooking', () => {
  it('is true only for shop visits', () => {
    expect(isShopBooking({ service_location_type: 'shop' })).toBe(true);
    expect(isShopBooking({ service_location_type: ' Shop ' })).toBe(true);
    expect(isShopBooking({ service_location_type: 'mobile' })).toBe(false);
    expect(isShopBooking({ service_location_type: null })).toBe(false);
    expect(isShopBooking(null)).toBe(false);
  });
});
