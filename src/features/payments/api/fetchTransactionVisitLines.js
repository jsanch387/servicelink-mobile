import { supabase } from '../../../lib/supabase';
import { visitLinesFromBooking } from '../utils/buildTransactionDetail';
import { localBookingPaymentId } from './fetchTransactionBookingLabels';

const BOOKING_COLUMNS = 'service_name, job_details, addon_details';

/**
 * Every service and add-on on the visit behind a transaction. Empty when it is not a booking.
 *
 * @param {{ bookingId?: string; id?: string }} item
 * @returns {Promise<{ name: string; addOns: string[] }[]>}
 */
export async function fetchTransactionVisitLines(item) {
  const bookingId = String(item?.bookingId ?? '').trim();
  const paymentId = localBookingPaymentId(item?.id);

  if (bookingId) {
    const { data, error } = await supabase
      .from('bookings')
      .select(BOOKING_COLUMNS)
      .eq('id', bookingId)
      .maybeSingle();
    if (error || !data) return [];
    return visitLinesFromBooking(data);
  }

  if (!paymentId) return [];

  const { data, error } = await supabase
    .from('booking_payments')
    .select(`id, bookings(${BOOKING_COLUMNS})`)
    .eq('id', paymentId)
    .maybeSingle();
  if (error || !data) return [];
  const booking = Array.isArray(data.bookings) ? data.bookings[0] : data.bookings;
  return visitLinesFromBooking(booking);
}
