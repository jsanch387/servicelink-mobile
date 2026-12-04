import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Linking, Pressable, StyleSheet, View } from 'react-native';
import {
  AppText,
  InlineCardError,
  SettingsSection,
  SkeletonBox,
  SurfaceCard,
  useToast,
} from '../../../components/ui';
import { useTheme } from '../../../theme';
import {
  fireErrorHaptic,
  fireLightImpactHaptic,
  fireSelectionHaptic,
  fireSuccessHaptic,
} from '../../../utils/feedbackHaptics';
import { useAuth } from '../../auth';
import { GOOGLE_CONNECT_CONNECTING_LABEL } from '../constants/googleConnectCopy';
import {
  REVIEWS_SETTINGS_DESTINATION_GOOGLE,
  REVIEWS_SETTINGS_DESTINATION_GOOGLE_HINT,
  REVIEWS_SETTINGS_DESTINATION_SERVICELINK,
  REVIEWS_SETTINGS_DESTINATION_SERVICELINK_HINT,
  REVIEWS_SETTINGS_GOOGLE_CONNECT,
  REVIEWS_SETTINGS_GOOGLE_CONNECTED,
  REVIEWS_SETTINGS_GOOGLE_COPIED,
  REVIEWS_SETTINGS_GOOGLE_COPY,
  REVIEWS_SETTINGS_GOOGLE_DISCONNECT,
  REVIEWS_SETTINGS_GOOGLE_DISCONNECT_BODY,
  REVIEWS_SETTINGS_GOOGLE_DISCONNECT_TITLE,
  REVIEWS_SETTINGS_GOOGLE_DISCONNECTING,
  REVIEWS_SETTINGS_GOOGLE_DISCONNECTED_LEAD,
  REVIEWS_SETTINGS_GOOGLE_DISCONNECTED_TITLE,
  REVIEWS_SETTINGS_GOOGLE_OPEN,
  REVIEWS_SETTINGS_GOOGLE_REVIEW_LINK,
  REVIEWS_SETTINGS_GOOGLE_TITLE,
  REVIEWS_SETTINGS_REQUESTS_LEAD,
  REVIEWS_SETTINGS_REQUESTS_TITLE,
} from '../constants/reviewsSettingsCopy';
import { useGoogleReviewConnection } from '../hooks/useGoogleReviewConnection';
import { useReviewSettings } from '../hooks/useReviewSettings';
import {
  isGoogleReviewDestinationEnabled,
  resolveDisplayedReviewRequestDestination,
} from '../utils/resolveReviewRequestDestination';
import { GoogleMark } from './GoogleMark';

const COPIED_FEEDBACK_MS = 1600;

function SettingsBlockSkeleton() {
  return (
    <View style={skeletonStyles.copy}>
      <SkeletonBox borderRadius={8} height={18} pulse width="46%" />
      <SkeletonBox borderRadius={8} height={14} pulse width="88%" />
      <SkeletonBox borderRadius={10} height={36} pulse width="100%" />
    </View>
  );
}

const skeletonStyles = StyleSheet.create({
  copy: {
    gap: 10,
  },
});

/**
 * Review settings. Destination changes and Google disconnect save through the server.
 */
export function ReviewsSettingsPanel() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const userId = user?.id;
  const google = useGoogleReviewConnection(userId);
  const settings = useReviewSettings(userId);
  const toast = useToast();
  const [copied, setCopied] = useState(false);
  const copiedTimer = useRef(/** @type {ReturnType<typeof setTimeout> | null} */ (null));

  useEffect(
    () => () => {
      if (copiedTimer.current) clearTimeout(copiedTimer.current);
    },
    [],
  );

  const googleEnabled = isGoogleReviewDestinationEnabled(google.connected);
  const selectedDestination = resolveDisplayedReviewRequestDestination(
    settings.destination,
    google.connected,
  );
  const styles = useMemo(
    () =>
      StyleSheet.create({
        root: {
          gap: 8,
          paddingTop: 8,
        },
        cardBody: {
          gap: 12,
          paddingHorizontal: 16,
          paddingVertical: 16,
        },
        title: {
          color: colors.text,
          fontSize: 17,
          fontWeight: '700',
          letterSpacing: -0.3,
        },
        body: {
          color: colors.textMuted,
          fontSize: 14,
          fontWeight: '500',
          lineHeight: 20,
        },
        connectFace: {
          alignItems: 'center',
          backgroundColor: '#ffffff',
          borderRadius: 10,
          flexDirection: 'row',
          gap: 8,
          justifyContent: 'center',
          minHeight: 44,
          paddingHorizontal: 12,
        },
        connectPressed: {
          backgroundColor: '#e5e5e5',
        },
        error: {
          color: colors.danger,
          fontSize: 13,
          fontWeight: '500',
          lineHeight: 18,
        },
        connectLabel: {
          color: '#000000',
          fontSize: 15,
          fontWeight: '600',
          letterSpacing: -0.2,
        },
        connectedRow: {
          alignItems: 'center',
          flexDirection: 'row',
          gap: 12,
          justifyContent: 'space-between',
        },
        connectedPill: {
          alignItems: 'center',
          alignSelf: 'flex-start',
          backgroundColor: '#ffffff',
          borderRadius: 10,
          flexDirection: 'row',
          gap: 8,
          minHeight: 36,
          paddingHorizontal: 12,
          paddingVertical: 8,
        },
        connectedLabel: {
          color: '#000000',
          fontSize: 14,
          fontWeight: '600',
          letterSpacing: -0.2,
        },
        disconnectHit: {
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 44,
          paddingHorizontal: 4,
        },
        disconnectLabel: {
          color: colors.textMuted,
          fontSize: 16,
          fontWeight: '600',
          letterSpacing: -0.2,
        },
        reviewLinkBlock: {
          gap: 8,
        },
        reviewLinkLabel: {
          color: colors.textMuted,
          fontSize: 14,
          fontWeight: '500',
          lineHeight: 20,
        },
        reviewLinkField: {
          alignItems: 'center',
          backgroundColor: colors.shell,
          borderColor: colors.border,
          borderRadius: 10,
          borderWidth: StyleSheet.hairlineWidth,
          flexDirection: 'row',
          gap: 4,
          minHeight: 44,
          paddingLeft: 12,
          paddingRight: 4,
        },
        reviewLinkTextCol: {
          flex: 1,
          justifyContent: 'center',
          minWidth: 0,
        },
        reviewLinkUrl: {
          color: colors.text,
          fontSize: 14,
          fontWeight: '500',
        },
        linkIconHit: {
          alignItems: 'center',
          height: 36,
          justifyContent: 'center',
          width: 36,
        },
        requestsHeader: {
          gap: 2,
          marginBottom: 12,
          marginTop: 22,
        },
        sectionTitle: {
          color: colors.textSecondary,
          fontSize: 15,
          fontWeight: '600',
          letterSpacing: -0.2,
        },
        requestsLead: {
          color: colors.textMuted,
          fontSize: 14,
          fontWeight: '500',
          lineHeight: 18,
        },
        optionList: {
          gap: 12,
        },
        optionDisabled: {
          opacity: 0.4,
        },
        option: {
          alignItems: 'flex-start',
          flexDirection: 'row',
          gap: 12,
        },
        optionPressed: {
          opacity: 0.72,
        },
        optionText: {
          flex: 1,
          gap: 4,
          minWidth: 0,
        },
        optionTitle: {
          color: colors.text,
          fontSize: 16,
          fontWeight: '600',
          letterSpacing: -0.2,
        },
        radioCol: {
          alignItems: 'center',
          justifyContent: 'flex-start',
          width: 22,
        },
        radioOuter: {
          alignItems: 'center',
          borderColor: colors.textMuted,
          borderRadius: 11,
          borderWidth: 1.5,
          height: 22,
          justifyContent: 'center',
          width: 22,
        },
        radioSelected: {
          backgroundColor: colors.text,
          borderColor: colors.text,
        },
      }),
    [colors],
  );

  const copyReviewLink = async () => {
    if (!google.googleReviewUrl) return;
    try {
      await Clipboard.setStringAsync(google.googleReviewUrl);
    } catch {
      return;
    }
    setCopied(true);
    fireLightImpactHaptic();
    if (copiedTimer.current) clearTimeout(copiedTimer.current);
    copiedTimer.current = setTimeout(() => setCopied(false), COPIED_FEEDBACK_MS);
  };

  const openReviewLink = () => {
    if (!google.googleReviewUrl) return;
    fireLightImpactHaptic();
    void Linking.openURL(google.googleReviewUrl);
  };

  const confirmDisconnect = () => {
    if (google.disconnectLoading) return;
    Alert.alert(REVIEWS_SETTINGS_GOOGLE_DISCONNECT_TITLE, REVIEWS_SETTINGS_GOOGLE_DISCONNECT_BODY, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: REVIEWS_SETTINGS_GOOGLE_DISCONNECT,
        style: 'destructive',
        onPress: () => {
          void google.disconnect().then((result) => {
            if (result.ok) {
              fireSuccessHaptic();
              return;
            }
            if (!result.userMessage) return;
            fireErrorHaptic();
            toast.error(result.userMessage);
          });
        },
      },
    ]);
  };

  const chooseDestination = (destination) => {
    if (settings.isSaving || selectedDestination === destination) return;
    if (destination === 'google' && !googleEnabled) return;
    fireSelectionHaptic();
    void settings.saveDestination(destination).catch((error) => {
      fireErrorHaptic();
      toast.error(
        error instanceof Error && error.message ? error.message : 'Could not save review settings.',
      );
    });
  };

  return (
    <View style={styles.root}>
      <SettingsSection first title={REVIEWS_SETTINGS_GOOGLE_TITLE}>
        {google.isLoading ? (
          <View style={styles.cardBody}>
            <SettingsBlockSkeleton />
          </View>
        ) : google.error ? (
          <View style={styles.cardBody}>
            <InlineCardError message={google.error} />
          </View>
        ) : google.connected ? (
          <View style={styles.cardBody}>
            <View style={styles.connectedRow}>
              <View accessibilityRole="text" style={styles.connectedPill}>
                <GoogleMark size={16} />
                <AppText style={styles.connectedLabel}>{REVIEWS_SETTINGS_GOOGLE_CONNECTED}</AppText>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{
                  busy: google.disconnectLoading,
                  disabled: google.disconnectLoading,
                }}
                disabled={google.disconnectLoading}
                style={styles.disconnectHit}
                onPress={confirmDisconnect}
              >
                <AppText style={styles.disconnectLabel}>
                  {google.disconnectLoading
                    ? REVIEWS_SETTINGS_GOOGLE_DISCONNECTING
                    : REVIEWS_SETTINGS_GOOGLE_DISCONNECT}
                </AppText>
              </Pressable>
            </View>
            {google.googleReviewUrl ? (
              <View style={styles.reviewLinkBlock}>
                <AppText style={styles.reviewLinkLabel}>
                  {REVIEWS_SETTINGS_GOOGLE_REVIEW_LINK}
                </AppText>
                <View style={styles.reviewLinkField}>
                  <View style={styles.reviewLinkTextCol}>
                    <AppText numberOfLines={1} style={styles.reviewLinkUrl}>
                      {google.googleReviewUrl}
                    </AppText>
                  </View>
                  <Pressable
                    accessibilityLabel={
                      copied ? REVIEWS_SETTINGS_GOOGLE_COPIED : REVIEWS_SETTINGS_GOOGLE_COPY
                    }
                    accessibilityRole="button"
                    hitSlop={6}
                    style={styles.linkIconHit}
                    onPress={() => {
                      void copyReviewLink();
                    }}
                  >
                    <Ionicons
                      color={colors.textMuted}
                      name={copied ? 'checkmark' : 'copy-outline'}
                      size={18}
                    />
                  </Pressable>
                  <Pressable
                    accessibilityLabel={REVIEWS_SETTINGS_GOOGLE_OPEN}
                    accessibilityRole="button"
                    hitSlop={6}
                    style={styles.linkIconHit}
                    onPress={openReviewLink}
                  >
                    <Ionicons color={colors.textMuted} name="open-outline" size={18} />
                  </Pressable>
                </View>
              </View>
            ) : null}
          </View>
        ) : (
          <View style={styles.cardBody}>
            <AppText style={styles.title}>{REVIEWS_SETTINGS_GOOGLE_DISCONNECTED_TITLE}</AppText>
            <AppText style={styles.body}>{REVIEWS_SETTINGS_GOOGLE_DISCONNECTED_LEAD}</AppText>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ busy: google.connectLoading, disabled: google.connectLoading }}
              disabled={google.connectLoading}
              onPress={() => {
                void google.startConnect();
              }}
            >
              {({ pressed }) => (
                <View
                  style={[
                    styles.connectFace,
                    pressed && !google.connectLoading && styles.connectPressed,
                  ]}
                >
                  {google.connectLoading ? (
                    <ActivityIndicator color="#000000" size="small" />
                  ) : (
                    <GoogleMark size={14} />
                  )}
                  <AppText style={styles.connectLabel}>
                    {google.connectLoading
                      ? GOOGLE_CONNECT_CONNECTING_LABEL
                      : REVIEWS_SETTINGS_GOOGLE_CONNECT}
                  </AppText>
                </View>
              )}
            </Pressable>
            {google.connectError ? (
              <AppText accessibilityRole="alert" style={styles.error}>
                {google.connectError}
              </AppText>
            ) : null}
          </View>
        )}
      </SettingsSection>

      <View>
        <View style={styles.requestsHeader}>
          <AppText accessibilityRole="header" style={styles.sectionTitle}>
            {REVIEWS_SETTINGS_REQUESTS_TITLE}
          </AppText>
          <AppText style={styles.requestsLead}>{REVIEWS_SETTINGS_REQUESTS_LEAD}</AppText>
        </View>
        {settings.isLoading || google.isLoading ? (
          <SurfaceCard padding="md">
            <SettingsBlockSkeleton />
          </SurfaceCard>
        ) : settings.error ? (
          <SurfaceCard padding="md">
            <InlineCardError message={settings.error} />
          </SurfaceCard>
        ) : (
          <View style={styles.optionList}>
            <DestinationOption
              hint={REVIEWS_SETTINGS_DESTINATION_SERVICELINK_HINT}
              label={REVIEWS_SETTINGS_DESTINATION_SERVICELINK}
              saving={settings.isSaving}
              selected={selectedDestination === 'servicelink'}
              styles={styles}
              onPress={() => chooseDestination('servicelink')}
            />
            <DestinationOption
              disabled={!googleEnabled}
              hint={REVIEWS_SETTINGS_DESTINATION_GOOGLE_HINT}
              label={REVIEWS_SETTINGS_DESTINATION_GOOGLE}
              saving={settings.isSaving}
              selected={selectedDestination === 'google'}
              styles={styles}
              onPress={() => chooseDestination('google')}
            />
          </View>
        )}
      </View>
    </View>
  );
}

function DestinationOption({
  label,
  hint,
  selected,
  disabled = false,
  saving = false,
  onPress,
  styles,
}) {
  const { colors } = useTheme();
  const unavailable = disabled || saving;

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{
        busy: saving && selected,
        checked: selected,
        disabled: unavailable,
        selected,
      }}
      disabled={unavailable || selected}
      onPress={onPress}
    >
      {({ pressed }) => (
        <SurfaceCard padding="md" style={disabled ? styles.optionDisabled : null}>
          <View style={[styles.option, pressed && !unavailable && styles.optionPressed]}>
            <View style={styles.optionText}>
              <AppText style={styles.optionTitle}>{label}</AppText>
              <AppText style={styles.body}>{hint}</AppText>
            </View>
            <View style={styles.radioCol}>
              {saving && selected ? (
                <ActivityIndicator color={colors.text} size="small" />
              ) : (
                <View style={[styles.radioOuter, selected && styles.radioSelected]}>
                  {selected ? (
                    <MaterialCommunityIcons color={colors.shell} name="check-bold" size={13} />
                  ) : null}
                </View>
              )}
            </View>
          </View>
        </SurfaceCard>
      )}
    </Pressable>
  );
}
