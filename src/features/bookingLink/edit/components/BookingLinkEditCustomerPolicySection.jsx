import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Switch, View } from 'react-native';
import { AppText, AppTextInput, SurfaceCard } from '../../../../components/ui';
import { useTheme } from '../../../../theme';
import { BOOKING_POLICY_MAX_LENGTH } from '../constants/bookingLinkCustomerPolicy';

export function BookingLinkEditCustomerPolicySection({
  styles,
  policyEnabled,
  onPolicyEnabledChange,
  policyInput,
  onPolicyInputChange,
}) {
  const { t } = useTranslation();
  const { colors, isDark } = useTheme();

  const switchTrackColor = useMemo(
    () => ({ false: colors.borderStrong, true: colors.timelineCompletedFill }),
    [colors],
  );

  const count = policyInput.length;

  return (
    <View style={styles.bookingBlock}>
      <AppText style={styles.sectionTitle}>
        {t('bookingLink.customerPolicy')}
      </AppText>
      <AppText style={[styles.sectionBody, styles.bookingPolicyHint]}>
        {t('bookingLink.policyMustAgree', 'Customers must agree before they can book.')}
      </AppText>

      <SurfaceCard padding={policyEnabled ? 'md' : 'sm'} style={styles.editSectionCard}>
        <View style={styles.bookingLanguageRowSolo}>
          <View style={styles.bookingLanguageLabelCol}>
            <AppText style={styles.bookingLanguageLabel}>
              {t('bookingLink.requireAgreement')}
            </AppText>
          </View>
          <Switch
            accessibilityLabel={
              policyEnabled
                ? t('bookingLink.requireAgreementEnabled', 'Require agreement enabled')
                : t('bookingLink.requireAgreementDisabled', 'Require agreement disabled')
            }
            thumbColor={isDark ? '#f8fafc' : '#f4f4f5'}
            trackColor={switchTrackColor}
            value={policyEnabled}
            onValueChange={onPolicyEnabledChange}
          />
        </View>

        {policyEnabled ? (
          <View style={styles.bookingPolicyFields}>
            <AppText style={styles.bookingPolicyLabel}>
              {t('bookingLink.policy')}
            </AppText>
            <View style={styles.multilineInputShell}>
              <AppTextInput
                accessibilityLabel={t('bookingLink.policy')}
                maxLength={BOOKING_POLICY_MAX_LENGTH}
                multiline
                nestedScrollEnabled
                placeholder={t(
                  'bookingLink.policyPlaceholder',
                  'Write the policy customers agree to',
                )}
                placeholderTextColor={colors.placeholder}
                scrollEnabled
                style={styles.multilineInput}
                textAlignVertical="top"
                value={policyInput}
                onChangeText={onPolicyInputChange}
              />
            </View>
            <AppText style={styles.bookingPolicyCount}>
              {count}/{BOOKING_POLICY_MAX_LENGTH}
            </AppText>
          </View>
        ) : null}
      </SurfaceCard>
    </View>
  );
}
