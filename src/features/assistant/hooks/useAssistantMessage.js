import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../auth';
import { getBookingLinkHttpsUrl } from '../../home/utils/bookingLink';
import { shopProfileQueryOptions } from '../../shop/shopProfileQueryOptions';
import { assistantCustomerMessage } from '../utils/assistantPrepare';

/**
 * The v1 text for this subject, with the shop name when we know it.
 *
 * @param {string | undefined} subject
 */
export function useAssistantMessage(subject) {
  const { user } = useAuth();
  const shop = useQuery(shopProfileQueryOptions(user?.id));
  const businessName = shop.data?.business_name ?? '';
  const bookingUrl = getBookingLinkHttpsUrl(shop.data?.business_slug);

  return assistantCustomerMessage({ subject, businessName, bookingUrl });
}
