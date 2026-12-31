import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, StyleSheet, View } from 'react-native';
import { AppText, BottomSheetModal, Button } from '../../../components/ui';
import { useTheme } from '../../../theme';
import { getTapToPayHowItWorksCopy } from '../constants/tapToPayHowItWorksCopy';
import {
  getTapToPayEducationUnavailableMessage,
  isTapToPayEducationAvailable,
  presentTapToPayEducation,
} from '../native/presentTapToPayEducation';

/**
 * ServiceLink checkout explainer with optional replay of Apple’s merchant education.
 */
export function TapToPayHowItWorksSheet({ visible, onRequestClose }) {
  const { t } = useTranslation();
  const copy = getTapToPayHowItWorksCopy();
  const { colors } = useTheme();
  const dismiss = onRequestClose ?? (() => {});
  const [openingDemo, setOpeningDemo] = useState(false);
  const canViewDemo = isTapToPayEducationAvailable();
  const demoTitle = t('tapToPay.demoTitle', { defaultValue: 'Tap to Pay demo' });

  const openAppleDemo = useCallback(async () => {
    if (!isTapToPayEducationAvailable()) {
      Alert.alert(demoTitle, getTapToPayEducationUnavailableMessage());
      return;
    }

    setOpeningDemo(true);
    try {
      await presentTapToPayEducation({ markSeen: false });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : t('tapToPay.couldNotOpenDemo', { defaultValue: 'Could not open Tap to Pay demo.' });
      Alert.alert(demoTitle, message);
    } finally {
      setOpeningDemo(false);
    }
  }, [demoTitle, t]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        intro: {
          color: colors.textMuted,
          fontSize: 15,
          fontWeight: '500',
          lineHeight: 22,
          marginBottom: 18,
        },
        steps: {
          gap: 14,
          marginBottom: canViewDemo ? 18 : 0,
        },
        stepRow: {
          alignItems: 'flex-start',
          flexDirection: 'row',
          gap: 12,
        },
        stepNumber: {
          alignItems: 'center',
          backgroundColor: colors.buttonPrimaryBg,
          borderRadius: 999,
          height: 24,
          justifyContent: 'center',
          marginTop: 1,
          minWidth: 24,
          paddingHorizontal: 6,
        },
        stepNumberText: {
          color: colors.buttonPrimaryText,
          fontSize: 13,
          fontWeight: '700',
        },
        stepTextCol: {
          flex: 1,
          minWidth: 0,
        },
        stepText: {
          color: colors.textSecondary,
          fontSize: 15,
          fontWeight: '500',
          lineHeight: 22,
        },
        demoBlock: {
          gap: 12,
          marginBottom: 4,
        },
        demoHint: {
          color: colors.textMuted,
          fontSize: 14,
          fontWeight: '500',
          lineHeight: 20,
        },
        footer: {
          gap: 10,
          marginTop: 20,
        },
      }),
    [canViewDemo, colors],
  );

  return (
    <BottomSheetModal
      fitContent
      footer={
        <View style={styles.footer}>
          {canViewDemo ? (
            <Button
              fullWidth
              loading={openingDemo}
              title={copy.viewDemoLabel}
              variant="primary"
              onPress={() => {
                void openAppleDemo();
              }}
            />
          ) : null}
          <Button fullWidth title={copy.dismissLabel} variant="secondary" onPress={dismiss} />
        </View>
      }
      sheetHeightPercent={58}
      title={copy.sheetTitle}
      visible={visible}
      onRequestClose={dismiss}
    >
      <AppText style={styles.intro}>{copy.intro}</AppText>
      <View style={styles.steps}>
        {copy.steps.map((step, index) => (
          <View key={step} style={styles.stepRow}>
            <View style={styles.stepNumber}>
              <AppText style={styles.stepNumberText}>{index + 1}</AppText>
            </View>
            <View style={styles.stepTextCol}>
              <AppText style={styles.stepText}>{step}</AppText>
            </View>
          </View>
        ))}
      </View>
      {canViewDemo ? (
        <View style={styles.demoBlock}>
          <AppText style={styles.demoHint}>{copy.viewDemoHint}</AppText>
        </View>
      ) : null}
    </BottomSheetModal>
  );
}
