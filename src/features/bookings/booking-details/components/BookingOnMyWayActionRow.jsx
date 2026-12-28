import { useTranslation } from 'react-i18next';
import { Button } from '../../../../components/ui';

/**
 * Opens the device Messages app with a prefilled "On my way" text from booking details.
 *
 * @param {{
 *   alreadySent?: boolean;
 *   disabled?: boolean;
 *   hasCustomerSmsPhone?: boolean;
 *   onPress?: () => void;
 * }} props
 */
export function BookingOnMyWayActionRow({
  alreadySent = false,
  disabled = false,
  hasCustomerSmsPhone = false,
  onPress,
}) {
  const { t } = useTranslation();
  if (alreadySent) {
    return (
      <Button
        accessibilityLabel={t('bookings.customerNotified')}
        disabled
        fullWidth
        iconColor="#ffffff"
        iconName="checkmark-circle-outline"
        subduedWhenDisabled={false}
        title={t('bookings.customerNotified')}
        variant="secondary"
      />
    );
  }

  return (
    <Button
      accessibilityHint={
        hasCustomerSmsPhone
          ? t('bookings.opensMessagesOnMyWay')
          : t('bookings.opensMessagesAddPhone')
      }
      accessibilityLabel={t('bookings.onMyWay')}
      disabled={disabled}
      fullWidth
      iconName="chatbubble-ellipses-outline"
      title={t('bookings.onMyWay')}
      variant="secondary"
      onPress={onPress}
    />
  );
}
