/**
 * True when the visit happens at the shop, so the owner is not traveling to the customer.
 *
 * @param {{ service_location_type?: string | null } | null | undefined} booking
 * @returns {boolean}
 */
export function isShopBooking(booking) {
  return (
    String(booking?.service_location_type ?? '')
      .trim()
      .toLowerCase() === 'shop'
  );
}
