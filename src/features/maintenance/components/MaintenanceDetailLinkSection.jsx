import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { AppText, Button, DetailsSectionCard } from '../../../components/ui';
import { FONT_FAMILIES, useTheme } from '../../../theme';

/**
 * @param {object} props
 * @param {boolean} props.canCopyLink
 * @param {boolean} props.linkCopied
 * @param {() => void} props.onCopyLink
 */
export function MaintenanceDetailLinkSection({ canCopyLink, linkCopied, onCopyLink }) {
  const { t } = useTranslation();
  const { colors } = useTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        inner: {
          gap: 14,
        },
        helper: {
          color: colors.textMuted,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 14,
          fontWeight: '500',
          letterSpacing: -0.1,
          lineHeight: 21,
        },
      }),
    [colors],
  );

  return (
    <DetailsSectionCard bodyPadding="roomy" title={t('maintenance.link')}>
      <View style={styles.inner}>
        <AppText style={styles.helper}>
          {canCopyLink ? t('maintenance.linkReady') : t('maintenance.linkUnavailable')}
        </AppText>
        {canCopyLink ? (
          <Button
            fullWidth
            iconName={linkCopied ? 'checkmark-circle' : 'link-outline'}
            title={linkCopied ? t('maintenance.linkCopied') : t('maintenance.copyLink')}
            variant="secondary"
            onPress={onCopyLink}
          />
        ) : null}
      </View>
    </DetailsSectionCard>
  );
}
