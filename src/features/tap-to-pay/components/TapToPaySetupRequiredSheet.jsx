import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { AppText, BottomSheetModal, Button } from '../../../components/ui';
import { useTheme } from '../../../theme';
import { getTapToPayConnectCopy } from '../constants/tapToPayConnectCopy';

/**
 * Shown from Complete when Tap to Pay is tapped but Stripe / Terminal is not ready.
 * Team members collect on the shop account. They do not open payment setup.
 *
 * @param {{
 *   visible: boolean;
 *   onRequestClose?: () => void;
 *   onSetupPress?: () => void;
 *   isMember?: boolean;
 * }} props
 */
export function TapToPaySetupRequiredSheet({
  visible,
  onRequestClose,
  onSetupPress,
  isMember = false,
}) {
  useTranslation();
  const copy = getTapToPayConnectCopy();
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

  if (isMember) {
    return (
      <BottomSheetModal
        fitContent
        footer={
          <View style={styles.footer}>
            <Button
              fullWidth
              title={copy.memberNotReadyCta}
              variant="surfaceLight"
              onPress={dismiss}
            />
          </View>
        }
        sheetHeightPercent={40}
        title={copy.memberNotReadyTitle}
        visible={visible}
        onRequestClose={dismiss}
      >
        <AppText style={styles.body}>{copy.memberNotReadyHint}</AppText>
      </BottomSheetModal>
    );
  }

  return (
    <BottomSheetModal
      fitContent
      footer={
        <View style={styles.footer}>
          <Button
            fullWidth
            title={copy.setupPaymentsCta}
            variant="primary"
            onPress={() => {
              onSetupPress?.();
            }}
          />
          <Button fullWidth title={copy.dismissLabel} variant="secondary" onPress={dismiss} />
        </View>
      }
      sheetHeightPercent={40}
      title={copy.notSetUpTitle}
      visible={visible}
      onRequestClose={dismiss}
    >
      <AppText style={styles.body}>{copy.notSetUpHint}</AppText>
    </BottomSheetModal>
  );
}
