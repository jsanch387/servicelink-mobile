import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { AppText, BottomSheetModal, Button } from '../../../components/ui';
import { useTheme } from '../../../theme';
import { getTapToPayEnableCopy } from '../constants/tapToPayEnableCopy';

/**
 * Shown once after Stripe Connect succeeds — nudges explicit Tap to Pay enable on Payments.
 */
export function TapToPayEnablePromptSheet({
  visible,
  enabling = false,
  onEnablePress,
  onRequestClose,
}) {
  useTranslation();
  const copy = getTapToPayEnableCopy();
  const { colors } = useTheme();
  const dismiss = onRequestClose ?? (() => {});

  const styles = useMemo(
    () =>
      StyleSheet.create({
        body: {
          color: colors.textMuted,
          fontSize: 15,
          fontWeight: '500',
          lineHeight: 22,
        },
        footer: {
          gap: 10,
          marginTop: 20,
        },
      }),
    [colors],
  );

  return (
    <BottomSheetModal
      fitContent
      footer={
        <View style={styles.footer}>
          <Button
            fullWidth
            loading={enabling}
            title={copy.promptCta}
            variant="primary"
            onPress={() => {
              onEnablePress?.();
            }}
          />
          <Button
            fullWidth
            disabled={enabling}
            title={copy.promptDismiss}
            variant="secondary"
            onPress={dismiss}
          />
        </View>
      }
      sheetHeightPercent={38}
      title={copy.promptTitle}
      visible={visible}
      onRequestClose={dismiss}
    >
      <AppText style={styles.body}>{copy.promptBody}</AppText>
    </BottomSheetModal>
  );
}
