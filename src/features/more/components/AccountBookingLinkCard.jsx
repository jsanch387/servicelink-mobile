import Ionicons from '@expo/vector-icons/Ionicons';
import * as Clipboard from 'expo-clipboard';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, Share, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppText, SurfaceCard } from '../../../components/ui';
import { BOOKING_LINK_HOST } from '../../home/utils/bookingLink';
import { FONT_FAMILIES, useTheme } from '../../../theme';

function BookingLinkAction({ disabled, icon, label, onPress }) {
  const { colors } = useTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        hit: {
          flex: 1,
          minWidth: 0,
        },
        action: {
          alignItems: 'center',
          flexDirection: 'row',
          gap: 6,
          justifyContent: 'center',
          minHeight: 44,
          paddingHorizontal: 4,
        },
        pressed: {
          opacity: 0.7,
        },
        disabled: {
          opacity: 0.4,
        },
        label: {
          color: colors.text,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 13,
          fontWeight: '500',
          letterSpacing: -0.1,
        },
      }),
    [colors],
  );

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={styles.hit}
    >
      {({ pressed }) => (
        <View
          style={[
            styles.action,
            pressed && !disabled && styles.pressed,
            disabled && styles.disabled,
          ]}
        >
          <Ionicons color={colors.text} name={icon} size={14} />
          <AppText numberOfLines={1} style={styles.label}>
            {label}
          </AppText>
        </View>
      )}
    </Pressable>
  );
}

export function AccountBookingLinkCard({
  hasSlug,
  displayLink,
  httpsUrl,
  canEditSlug,
  onChangeLink,
}) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);
  const slug = hasSlug ? String(displayLink ?? '').replace(`${BOOKING_LINK_HOST}/`, '') : '';

  const styles = useMemo(
    () =>
      StyleSheet.create({
        card: {
          overflow: 'hidden',
          paddingHorizontal: 0,
          paddingVertical: 0,
        },
        linkWrap: {
          paddingHorizontal: 18,
          paddingVertical: 18,
        },
        host: {
          color: colors.textMuted,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 14,
          letterSpacing: -0.2,
        },
        slug: {
          color: colors.text,
          fontFamily: FONT_FAMILIES.semibold,
          fontSize: 14,
          fontWeight: '600',
          letterSpacing: -0.2,
        },
        empty: {
          color: colors.textMuted,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 14,
          letterSpacing: -0.1,
        },
        divider: {
          backgroundColor: colors.border,
          height: StyleSheet.hairlineWidth,
          width: '100%',
        },
        actions: {
          alignItems: 'stretch',
          flexDirection: 'row',
        },
        actionDivider: {
          alignSelf: 'stretch',
          backgroundColor: colors.border,
          width: StyleSheet.hairlineWidth,
        },
      }),
    [colors],
  );

  const handleCopyLink = useCallback(async () => {
    if (!httpsUrl) return;
    await Clipboard.setStringAsync(httpsUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [httpsUrl]);

  const handleShareLink = useCallback(async () => {
    if (!httpsUrl) return;
    await Share.share({ message: httpsUrl, url: httpsUrl });
  }, [httpsUrl]);

  return (
    <SurfaceCard padding="none" style={styles.card}>
      <View style={styles.linkWrap}>
        {hasSlug ? (
          <AppText numberOfLines={2} selectable>
            <AppText style={styles.host}>{`${BOOKING_LINK_HOST}/`}</AppText>
            <AppText style={styles.slug}>{slug}</AppText>
          </AppText>
        ) : (
          <AppText style={styles.empty}>{t('account.addPathToPublish')}</AppText>
        )}
      </View>
      <View style={styles.divider} />
      <View style={styles.actions}>
        <BookingLinkAction
          disabled={!hasSlug}
          icon={copied ? 'checkmark' : 'copy-outline'}
          label={copied ? t('common.copied') : t('common.copy')}
          onPress={() => {
            void handleCopyLink();
          }}
        />
        <View style={styles.actionDivider} />
        <BookingLinkAction
          disabled={!hasSlug}
          icon="share-outline"
          label={t('common.share')}
          onPress={() => {
            void handleShareLink();
          }}
        />
        <View style={styles.actionDivider} />
        <BookingLinkAction
          disabled={!canEditSlug}
          icon="pencil-outline"
          label={t('common.edit')}
          onPress={() => {
            if (canEditSlug) onChangeLink?.();
          }}
        />
      </View>
    </SurfaceCard>
  );
}
