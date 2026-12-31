import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, BottomSheetModal, Button } from '../../../../components/ui';
import { i18n } from '../../../../i18n';
import { useTheme } from '../../../../theme';
import { fireLightImpactHaptic } from '../../../../utils/feedbackHaptics';

/** @typedef {'cash' | 'payment_app' | 'other'} InPersonPaymentMethod */

const CLOSE_ANIMATION_MS = 280;

/**
 * @returns {ReadonlyArray<{ id: InPersonPaymentMethod; label: string }>}
 */
function getMethodOptions() {
  return [
    { id: 'cash', label: i18n.t('bookings.complete.cash') },
    { id: 'payment_app', label: i18n.t('bookings.complete.paymentApp') },
    { id: 'other', label: i18n.t('bookings.complete.other') },
  ];
}

/**
 * @param {InPersonPaymentMethod | string} method
 */
export function getInPersonPaymentRowLabel(method) {
  switch (method) {
    case 'cash':
      return i18n.t('bookings.complete.paidInCash');
    case 'payment_app':
      return i18n.t('bookings.complete.paidViaPaymentApp');
    default:
      return i18n.t('bookings.complete.paidOther');
  }
}

function formatUsd(amount) {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(safe);
}

/**
 * @param {{
 *   onClose: () => void;
 *   amountDue: number;
 *   tipCents?: number;
 *   onConfirm: (method: InPersonPaymentMethod) => void;
 *   requireMethod?: boolean;
 *   confirming?: boolean;
 *   keepOpenOnConfirm?: boolean;
 * }} props
 */
export function CompleteVisitMarkPaidSheet({
  onClose,
  amountDue,
  tipCents = 0,
  onConfirm,
  requireMethod = false,
  confirming = false,
  keepOpenOnConfirm = false,
}) {
  const { t } = useTranslation();
  const { colors, isDark } = useTheme();
  const methodOptions = getMethodOptions();
  const [visible, setVisible] = useState(true);
  const pendingAfterCloseRef = useRef(null);
  const [selectedMethod, setSelectedMethod] = useState(
    /** @type {InPersonPaymentMethod | null} */ (requireMethod ? null : 'cash'),
  );

  const runClose = useCallback((afterClose) => {
    pendingAfterCloseRef.current = typeof afterClose === 'function' ? afterClose : null;
    setVisible(false);
  }, []);

  const finishPendingClose = useCallback(() => {
    const afterClose = pendingAfterCloseRef.current;
    pendingAfterCloseRef.current = null;
    afterClose?.();
  }, []);

  useEffect(() => {
    if (visible) {
      return undefined;
    }
    const delay =
      typeof process !== 'undefined' && process.env.NODE_ENV === 'test' ? 0 : CLOSE_ANIMATION_MS;
    const id = setTimeout(finishPendingClose, delay);
    return () => clearTimeout(id);
  }, [finishPendingClose, visible]);

  const close = useCallback(() => {
    if (confirming) return;
    runClose(onClose);
  }, [confirming, onClose, runClose]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        body: {
          gap: 24,
          width: '100%',
        },
        amountBlock: {
          gap: 6,
        },
        amountLine: {
          color: colors.text,
          fontSize: 28,
          fontWeight: '800',
          letterSpacing: -0.5,
          lineHeight: 34,
        },
        sheetHint: {
          color: colors.textMuted,
          fontSize: 14,
          fontWeight: '500',
          lineHeight: 20,
        },
        methodPanel: {
          borderColor: isDark ? 'rgba(255,255,255,0.14)' : colors.border,
          borderRadius: 16,
          borderWidth: 1,
          padding: 5,
        },
        methodTrack: {
          flexDirection: 'row',
          gap: 5,
        },
        methodOption: {
          alignItems: 'center',
          borderRadius: 11,
          flex: 1,
          justifyContent: 'center',
          minHeight: 48,
          paddingHorizontal: 8,
          paddingVertical: 12,
        },
        methodOptionSelected: {
          backgroundColor: colors.buttonPrimaryBg,
        },
        methodOptionUnselected: {
          backgroundColor: 'transparent',
        },
        methodLabel: {
          fontSize: 14,
          fontWeight: '600',
          letterSpacing: -0.1,
          textAlign: 'center',
        },
        methodLabelSelected: {
          color: colors.buttonPrimaryText,
        },
        methodLabelUnselected: {
          color: colors.textSecondary,
        },
        footerWrap: {
          marginTop: 24,
        },
        footer: {
          flexDirection: 'row',
          gap: 12,
        },
        footerGrow: {
          flex: 1,
        },
      }),
    [colors, isDark],
  );

  const handleConfirm = () => {
    if (!selectedMethod || confirming) return;
    const method = selectedMethod;
    void fireLightImpactHaptic().finally(() => {
      onConfirm(method);
      if (!keepOpenOnConfirm) close();
    });
  };

  return (
    <BottomSheetModal
      fitContent
      footer={
        <View style={styles.footerWrap}>
          <View style={styles.footer}>
            <View style={styles.footerGrow}>
              <Button
                disabled={confirming}
                fullWidth
                title={t('common.cancel')}
                variant="secondary"
                onPress={close}
              />
            </View>
            <View style={styles.footerGrow}>
              <Button
                disabled={!selectedMethod || confirming}
                fullWidth
                loading={confirming}
                title={t('bookings.complete.markAsPaid')}
                variant="primary"
                onPress={handleConfirm}
              />
            </View>
          </View>
        </View>
      }
      showCloseButton
      showHeaderDivider
      title={t('bookings.complete.markAsPaid')}
      visible={visible}
      onRequestClose={close}
    >
      <View style={styles.body}>
        <View style={styles.amountBlock}>
          <AppText accessibilityRole="text" style={styles.amountLine}>
            {formatUsd(amountDue)}
          </AppText>
          <AppText style={styles.sheetHint}>
            {tipCents > 0
              ? t('bookings.complete.includesTip', {
                  amount: formatUsd(tipCents / 100),
                  defaultValue: 'Includes a {{amount}} tip.',
                })
              : t('bookings.complete.recordPaymentOutside')}
          </AppText>
        </View>

        <View style={styles.methodPanel}>
          <View style={styles.methodTrack}>
            {methodOptions.map((option) => {
              const selected = selectedMethod === option.id;
              return (
                <Pressable
                  key={option.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  hitSlop={{ top: 4, bottom: 4 }}
                  style={[
                    styles.methodOption,
                    selected ? styles.methodOptionSelected : styles.methodOptionUnselected,
                  ]}
                  onPress={() => {
                    if (!confirming) setSelectedMethod(option.id);
                  }}
                >
                  <AppText
                    style={[
                      styles.methodLabel,
                      selected ? styles.methodLabelSelected : styles.methodLabelUnselected,
                    ]}
                  >
                    {option.label}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </BottomSheetModal>
  );
}
