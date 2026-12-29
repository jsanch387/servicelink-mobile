import { useCallback, useMemo } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppText, Button, SurfaceCard } from '../../../components/ui';
import { getWebAccountAdminUrl } from '../../../lib/webAppOrigin';
import { useTheme } from '../../../theme';

/**
 * Account administration on web — opens the ServiceLink site in the browser (not in-app checkout).
 */
export function AccountWebPanelNote() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const websiteUrl = useMemo(() => getWebAccountAdminUrl(), []);

  const handleOpenWebsite = useCallback(() => {
    void Linking.openURL(websiteUrl);
  }, [websiteUrl]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        root: {
          marginTop: 22,
        },
        title: {
          color: colors.textSecondary,
          fontSize: 15,
          fontWeight: '600',
          letterSpacing: -0.2,
          marginBottom: 8,
        },
        body: {
          color: colors.textMuted,
          fontSize: 14,
          fontWeight: '500',
          letterSpacing: -0.05,
          lineHeight: 20,
        },
        openButton: {
          marginTop: 16,
        },
      }),
    [colors.textMuted, colors.textSecondary],
  );

  return (
    <View style={styles.root}>
      <AppText accessibilityRole="header" style={styles.title}>
        {t('account.yourPlan')}
      </AppText>
      <SurfaceCard padding="md">
        <AppText style={styles.body}>{t('account.planBody')}</AppText>
        <Button
          accessibilityHint={t('account.opensPlanOnWeb')}
          accessibilityLabel={t('account.managePlan')}
          fullWidth
          iconName="open-outline"
          iconPosition="right"
          style={styles.openButton}
          title={t('account.managePlan')}
          variant="secondary"
          onPress={handleOpenWebsite}
        />
      </SurfaceCard>
    </View>
  );
}
