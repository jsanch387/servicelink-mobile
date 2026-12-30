import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Keyboard, Pressable, StyleSheet, View } from 'react-native';
import {
  AppText,
  BottomSheetModal,
  Button,
  SurfaceCard,
  SurfaceTextField,
  WhiteSegmentedTabs,
} from '../../../../components/ui';
import { useTheme } from '../../../../theme';
import {
  TAP_TO_PAY_TIP_PRESETS,
  formatTipUsd,
  parseTipAmountInputToCents,
  tipCentsFromPercent,
} from '../../../tap-to-pay/utils/tapToPayTip';

const CLOSE_ANIMATION_MS = 280;

function normalizeFeeAmountInput(rawText) {
  const input = String(rawText ?? '').replace(/\$/g, '');
  let out = '';
  let dotSeen = false;
  for (const ch of input) {
    if (ch >= '0' && ch <= '9') {
      out += ch;
      continue;
    }
    if (ch === '.' && !dotSeen) {
      out += ch;
      dotSeen = true;
    }
  }
  const parts = out.split('.');
  if (parts.length <= 1) {
    return out;
  }
  return `${parts[0]}.${parts.slice(1).join('').slice(0, 2)}`;
}

/**
 * @param {number} amount
 * @returns {string}
 */
function formatUsd(amount) {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD',
  }).format(safe);
}

/**
 * Slides up over the complete-visit Payment screen to add or clear a fee, discount, or tip.
 *
 * @param {{
 *   items?: Array<{ id: string; label: string; amount: number }>;
 *   amountDue?: number;
 *   tipCents?: number;
 *   onClose: () => void;
 *   onAdd: (fee: { id: string; label: string; amount: number }) => void;
 *   onRemove?: (id: string) => void;
 *   onTipChange?: (tipCents: number) => void;
 * }} props
 */
export function CompleteVisitAddFeeSheet({
  items = [],
  amountDue = 0,
  tipCents = 0,
  onClose,
  onAdd,
  onRemove,
  onTipChange,
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [added, setAdded] = useState(items);
  const [visible, setVisible] = useState(true);
  const pendingAfterCloseRef = useRef(null);
  const idRef = useRef(0);
  const [mode, setMode] = useState(/** @type {'fee' | 'discount' | 'tip'} */ ('fee'));
  const [label, setLabel] = useState('');
  const [amount, setAmount] = useState('');
  const [tipAmount, setTipAmount] = useState('');
  const [tipSelection, setTipSelection] = useState(/** @type {number | 'custom' | null} */ (null));
  const [shownTipCents, setShownTipCents] = useState(() =>
    Math.max(0, Math.round(Number(tipCents) || 0)),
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
    Keyboard.dismiss();
    runClose(onClose);
  }, [onClose, runClose]);

  const parsedAmount = Number.parseFloat(amount.replace(/[^0-9.]/g, ''));
  const canAdd = Number.isFinite(parsedAmount) && parsedAmount > 0;
  const isDiscount = mode === 'discount';
  const isTip = mode === 'tip';
  const fees = added.filter((item) => item.amount >= 0);
  const discounts = added.filter((item) => item.amount < 0);
  const visibleItems = isDiscount ? discounts : fees;
  const hasAdded = fees.length > 0 || discounts.length > 0 || shownTipCents > 0;
  const baseCents = Math.max(0, Math.round(Number(amountDue) * 100) || 0);
  const parsedTipCents = parseTipAmountInputToCents(tipAmount);
  const canAddTip = parsedTipCents != null;

  const handleClear = (id) => {
    setAdded((prev) => prev.filter((item) => item.id !== id));
    onRemove?.(id);
  };

  const handleAdd = () => {
    if (!canAdd) {
      return;
    }
    const next = {
      id: `adj-${Date.now()}-${idRef.current++}`,
      label:
        label.trim() ||
        (isDiscount ? t('bookings.complete.discount') : t('bookings.complete.additionalFee')),
      amount: isDiscount ? -parsedAmount : parsedAmount,
    };
    setAdded((prev) => [...prev, next]);
    onAdd(next);
    setLabel('');
    setAmount('');
    Keyboard.dismiss();
  };

  const selectTipPercent = (percent) => {
    const cents = tipCentsFromPercent(baseCents, percent);
    setTipSelection(percent);
    setTipAmount(cents > 0 ? (cents / 100).toFixed(2) : '');
  };

  const handleAddTip = () => {
    if (parsedTipCents == null) {
      return;
    }
    setShownTipCents(parsedTipCents);
    onTipChange?.(parsedTipCents);
    setTipAmount('');
    setTipSelection(null);
    Keyboard.dismiss();
  };

  const handleClearTip = () => {
    setShownTipCents(0);
    onTipChange?.(0);
    setTipAmount('');
    setTipSelection(null);
  };

  const styles = useMemo(
    () =>
      StyleSheet.create({
        body: {
          gap: 16,
          width: '100%',
        },
        fieldFlush: {
          marginBottom: 0,
        },
        itemCard: {
          paddingLeft: 14,
          paddingRight: 6,
          paddingVertical: 10,
          width: '100%',
        },
        addedGroup: {
          gap: 8,
          width: '100%',
        },
        addedLabel: {
          color: colors.textMuted,
          fontSize: 13,
          fontWeight: '500',
          marginBottom: 6,
        },
        addedRow: {
          alignItems: 'center',
          flexDirection: 'row',
          gap: 8,
          width: '100%',
        },
        addedTextCol: {
          flex: 1,
          justifyContent: 'center',
          minWidth: 0,
        },
        addedTitle: {
          color: colors.text,
          fontSize: 16,
          fontWeight: '400',
          lineHeight: 20,
        },
        addedAmount: {
          color: colors.textMuted,
          fontSize: 13,
          fontWeight: '500',
          lineHeight: 16,
          marginTop: 2,
        },
        addedDiscount: {
          color: colors.moneyPositive,
        },
        trashCol: {
          alignItems: 'center',
          height: 36,
          justifyContent: 'center',
          width: 36,
        },
        trashPressed: {
          opacity: 0.55,
        },
        footerWrap: {
          width: '100%',
        },
        footer: {
          flexDirection: 'row',
          gap: 12,
        },
        footerGrow: {
          flex: 1,
        },
        presetRow: {
          flexDirection: 'row',
          gap: 8,
          width: '100%',
        },
        presetPress: {
          flex: 1,
          minWidth: 0,
        },
        presetFace: {
          alignItems: 'center',
          borderRadius: 14,
          borderWidth: 1,
          justifyContent: 'center',
          minHeight: 64,
          paddingHorizontal: 8,
          paddingVertical: 10,
          width: '100%',
        },
        presetFaceSelected: {
          backgroundColor: colors.buttonPrimaryBg,
          borderColor: colors.buttonPrimaryBg,
        },
        presetFaceIdle: {
          backgroundColor: colors.cardSurface,
          borderColor: colors.border,
        },
        presetPercent: {
          fontSize: 17,
          fontWeight: '700',
          letterSpacing: -0.3,
        },
        presetAmount: {
          fontSize: 13,
          fontWeight: '600',
          marginTop: 2,
        },
      }),
    [colors],
  );

  return (
    <BottomSheetModal
      footer={
        <View style={styles.footerWrap}>
          <View style={styles.footer}>
            <View style={styles.footerGrow}>
              <Button
                fullWidth
                title={hasAdded ? t('common.done') : t('common.cancel')}
                variant="secondary"
                onPress={close}
              />
            </View>
            <View style={styles.footerGrow}>
              <Button
                disabled={isTip ? !canAddTip : !canAdd}
                fullWidth
                title={
                  isTip
                    ? t('bookings.complete.addTip')
                    : isDiscount
                      ? t('bookings.complete.addDiscount')
                      : t('bookings.complete.addFee')
                }
                variant="primary"
                onPress={isTip ? handleAddTip : handleAdd}
              />
            </View>
          </View>
        </View>
      }
      sheetHeightPercent={92}
      showCloseButton
      stickyFooter
      title={t('bookings.complete.feeDiscountOrTip')}
      visible={visible}
      onRequestClose={close}
    >
      <View style={styles.body}>
        <WhiteSegmentedTabs
          options={[
            { id: 'fee', label: t('bookings.complete.fee') },
            { id: 'discount', label: t('bookings.complete.discount') },
            { id: 'tip', label: t('bookings.complete.tip') },
          ]}
          value={mode}
          onChange={(id) => setMode(id === 'discount' || id === 'tip' ? id : 'fee')}
        />
        {isTip ? (
          <View style={styles.presetRow}>
            {TAP_TO_PAY_TIP_PRESETS.map((percent) => {
              const selected = tipSelection === percent;
              const presetCents = tipCentsFromPercent(baseCents, percent);
              const labelColor = selected ? colors.buttonPrimaryText : colors.text;
              const amountColor = selected ? colors.buttonPrimaryText : colors.textMuted;
              return (
                <Pressable
                  key={percent}
                  accessibilityLabel={t('common.percentA11y', {
                    percent,
                    amount: formatTipUsd(presetCents),
                  })}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  style={styles.presetPress}
                  onPress={() => selectTipPercent(percent)}
                >
                  <View
                    style={[
                      styles.presetFace,
                      selected ? styles.presetFaceSelected : styles.presetFaceIdle,
                    ]}
                  >
                    <AppText style={[styles.presetPercent, { color: labelColor }]}>
                      {percent}%
                    </AppText>
                    <AppText style={[styles.presetAmount, { color: amountColor }]}>
                      {formatTipUsd(presetCents)}
                    </AppText>
                  </View>
                </Pressable>
              );
            })}
          </View>
        ) : (
          <SurfaceTextField
            containerStyle={styles.fieldFlush}
            label={t('bookings.complete.description')}
            placeholder={
              isDiscount
                ? t('bookings.complete.returningCustomer')
                : t('bookings.complete.travelFee')
            }
            value={label}
            onChangeText={setLabel}
          />
        )}
        <SurfaceTextField
          containerStyle={styles.fieldFlush}
          keyboardType="decimal-pad"
          label={t('bookings.complete.amount', { defaultValue: 'Amount' })}
          placeholder="$0.00"
          value={isTip ? (tipAmount ? `$${tipAmount}` : '') : amount ? `$${amount}` : ''}
          onChangeText={(text) => {
            const next = normalizeFeeAmountInput(text);
            if (isTip) {
              setTipSelection('custom');
              setTipAmount(next);
              return;
            }
            setAmount(next);
          }}
        />

        {isTip && shownTipCents > 0 ? (
          <AddedGroup
            discount={false}
            items={[{ id: 'tip', label: t('bookings.complete.tip'), amount: shownTipCents / 100 }]}
            styles={styles}
            title={t('bookings.complete.tip')}
            onClear={handleClearTip}
          />
        ) : null}

        {!isTip && visibleItems.length > 0 ? (
          <AddedGroup
            discount={isDiscount}
            items={visibleItems}
            styles={styles}
            title={isDiscount ? t('bookings.complete.discounts') : t('bookings.complete.fees')}
            onClear={handleClear}
          />
        ) : null}
      </View>
    </BottomSheetModal>
  );
}

/**
 * @param {{
 *   title: string;
 *   items: Array<{ id: string; label: string; amount: number }>;
 *   discount: boolean;
 *   onClear: (id: string) => void;
 *   styles: Record<string, object>;
 * }} props
 */
function AddedGroup({ title, items, discount, onClear, styles }) {
  const { t } = useTranslation();
  const { colors } = useTheme();

  return (
    <View style={styles.addedGroup}>
      <AppText style={styles.addedLabel}>{title}</AppText>
      {items.map((item) => (
        <SurfaceCard key={item.id} outlined padding="none" style={styles.itemCard}>
          <View style={styles.addedRow}>
            <View style={styles.addedTextCol}>
              <AppText ellipsizeMode="tail" numberOfLines={1} style={styles.addedTitle}>
                {item.label}
              </AppText>
              <AppText style={[styles.addedAmount, discount ? styles.addedDiscount : null]}>
                {discount ? `−${formatUsd(Math.abs(item.amount))}` : formatUsd(item.amount)}
              </AppText>
            </View>
            <Pressable
              accessibilityLabel={`${t('common.remove')} ${item.label}`}
              accessibilityRole="button"
              hitSlop={8}
              onPress={() => onClear(item.id)}
            >
              {({ pressed }) => (
                <View style={[styles.trashCol, pressed ? styles.trashPressed : null]}>
                  <Ionicons color={colors.danger} name="trash-outline" size={18} />
                </View>
              )}
            </Pressable>
          </View>
        </SurfaceCard>
      ))}
    </View>
  );
}
