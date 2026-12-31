import { Ionicons } from '@expo/vector-icons';
import { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Linking, Platform, Pressable, StyleSheet, View } from 'react-native';
import { AppText, DetailsSectionCard } from '../../../../components/ui';
import { useTheme } from '../../../../theme';
import { openNativeSms } from '../../../../utils/openNativeSms';
import { phoneForSmsUri } from '../../../../utils/phone';
import { customerInitials } from '../../../customers/customer-details/utils/customerInitials';

const CARD_RADIUS = 16;
const ACTION_SIZE = 44;

/**
 * @param {object} props
 * @param {string} props.accessibilityLabel
 * @param {string} [props.accessibilityHint]
 * @param {keyof typeof Ionicons.glyphMap} props.icon
 * @param {() => void} props.onPress
 */
function ContactAction({ accessibilityLabel, accessibilityHint, icon, onPress }) {
  const { colors } = useTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        face: {
          alignItems: 'center',
          backgroundColor: colors.buttonSecondaryBg,
          borderRadius: 12,
          height: ACTION_SIZE,
          justifyContent: 'center',
          width: ACTION_SIZE,
        },
        pressed: {
          backgroundColor: colors.buttonSecondaryBgPressed,
        },
      }),
    [colors],
  );

  return (
    <Pressable
      accessibilityHint={accessibilityHint}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      onPress={onPress}
    >
      {({ pressed }) => (
        <View style={[styles.face, pressed && styles.pressed]}>
          <Ionicons color={colors.text} name={icon} size={18} />
        </View>
      )}
    </Pressable>
  );
}

/**
 * Customer name and message / call actions. The name opens the customer.
 *
 * @param {object} props
 * @param {{ id?: string | null, name?: string, phone?: string }} props.customer
 * @param {() => void} [props.onOpenCustomer]
 */
export function BookingCustomerCard({ customer, onOpenCustomer }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const name = String(customer?.name ?? '').trim() || t('common.customer');
  const initials = useMemo(() => customerInitials(name), [name]);
  const phone = String(customer?.phone ?? '').trim();
  const phoneUri = phoneForSmsUri(phone);
  const canOpen = typeof onOpenCustomer === 'function';

  const styles = useMemo(
    () =>
      StyleSheet.create({
        card: {
          borderRadius: CARD_RADIUS,
        },
        body: {
          padding: 12,
          width: '100%',
        },
        row: {
          alignItems: 'center',
          flexDirection: 'row',
          width: '100%',
        },
        namePress: {
          flex: 1,
          minWidth: 0,
        },
        identityRow: {
          alignItems: 'center',
          flexDirection: 'row',
          minHeight: ACTION_SIZE,
          width: '100%',
        },
        namePressed: {
          opacity: 0.72,
        },
        avatar: {
          alignItems: 'center',
          backgroundColor: colors.shellElevated,
          borderColor: colors.cardBorder,
          borderRadius: 20,
          borderWidth: 1,
          height: 40,
          justifyContent: 'center',
          marginRight: 12,
          width: 40,
        },
        initials: {
          color: colors.text,
          fontSize: 14,
          fontWeight: '600',
          letterSpacing: -0.2,
        },
        nameCol: {
          flex: 1,
          justifyContent: 'center',
          minWidth: 0,
        },
        name: {
          color: colors.text,
          fontSize: 16,
          fontWeight: '600',
          letterSpacing: -0.2,
        },
        actions: {
          alignItems: 'center',
          flexDirection: 'row',
          flexShrink: 0,
          gap: 8,
          marginLeft: 12,
        },
      }),
    [colors],
  );

  const handleCall = useCallback(async () => {
    if (!phoneUri) return;
    const telUrl = `tel:${phoneUri}`;
    try {
      if (Platform.OS === 'ios') {
        const supported = await Linking.canOpenURL(telUrl);
        if (!supported) {
          Alert.alert(t('bookings.unableToOpenPhone'), t('bookings.deviceCannotCall'));
          return;
        }
      }
      await Linking.openURL(telUrl);
    } catch {
      Alert.alert(t('bookings.unableToOpenPhone'), t('bookings.deviceCannotCall'));
    }
  }, [phoneUri, t]);

  const handleText = useCallback(() => {
    if (!phoneUri) return;
    void openNativeSms({
      address: phoneUri,
      noAddressMessage: t('bookings.noPhoneOnBooking'),
    });
  }, [phoneUri, t]);

  const nameBlock = (
    <View style={styles.identityRow}>
      <View style={styles.avatar}>
        <AppText style={styles.initials}>{initials}</AppText>
      </View>
      <View style={styles.nameCol}>
        <AppText numberOfLines={2} style={styles.name}>
          {name}
        </AppText>
      </View>
    </View>
  );

  return (
    <DetailsSectionCard flush cardStyle={styles.card} title={t('common.customer')}>
      <View style={styles.body}>
        <View style={styles.row}>
          {canOpen ? (
            <Pressable
              accessibilityHint={t('bookings.opensThisCustomer')}
              accessibilityLabel={t('bookings.viewCustomer', { name })}
              accessibilityRole="button"
              onPress={onOpenCustomer}
              style={styles.namePress}
            >
              {({ pressed }) => (
                <View style={pressed ? styles.namePressed : null}>{nameBlock}</View>
              )}
            </Pressable>
          ) : (
            <View style={styles.namePress}>{nameBlock}</View>
          )}
          {phoneUri ? (
            <View style={styles.actions}>
              <ContactAction
                accessibilityHint={t('bookings.opensMessagesToText')}
                accessibilityLabel={t('bookings.textCustomer', { name })}
                icon="chatbubble-ellipses"
                onPress={handleText}
              />
              <ContactAction
                accessibilityHint={t('bookings.opensPhoneToCall')}
                accessibilityLabel={t('bookings.callCustomer', { name })}
                icon="call"
                onPress={handleCall}
              />
            </View>
          ) : null}
        </View>
      </View>
    </DetailsSectionCard>
  );
}
