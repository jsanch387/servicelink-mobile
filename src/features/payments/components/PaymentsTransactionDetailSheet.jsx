import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { AppText, BottomSheetModal, SurfaceCard } from '../../../components/ui';
import { FONT_FAMILIES, useTheme } from '../../../theme';
import { fetchTransactionVisitLines } from '../api/fetchTransactionVisitLines';
import { buildTransactionDetail, isPayoutTransaction } from '../utils/buildTransactionDetail';

/**
 * Receipt for one transaction. Amount and customer up top. Services listed under the facts.
 *
 * @param {{
 *   item: import('../constants/paymentsTransactions').PaymentsTransactionItem | null;
 *   visible: boolean;
 *   onRequestClose: () => void;
 * }} props
 */
export function PaymentsTransactionDetailSheet({ item, visible, onRequestClose }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [visitLines, setVisitLines] = useState(
    /** @type {{ name: string; addOns: string[] }[] | null} */ (null),
  );

  useEffect(() => {
    if (!visible || !item || isPayoutTransaction(item)) {
      setVisitLines(null);
      return undefined;
    }
    let cancelled = false;
    setVisitLines(null);
    fetchTransactionVisitLines(item)
      .then((lines) => {
        if (!cancelled) setVisitLines(lines);
      })
      .catch(() => {
        if (!cancelled) setVisitLines([]);
      });
    return () => {
      cancelled = true;
    };
  }, [item, visible]);

  const detail = useMemo(
    () => (item ? buildTransactionDetail(item, visitLines) : null),
    [item, visitLines],
  );

  const styles = useMemo(
    () =>
      StyleSheet.create({
        hero: {
          alignItems: 'center',
          marginBottom: 22,
          paddingTop: 4,
        },
        amount: {
          color: colors.text,
          fontFamily: FONT_FAMILIES.bold,
          fontSize: 40,
          fontWeight: '700',
          letterSpacing: -1.2,
          textAlign: 'center',
        },
        caption: {
          color: colors.textMuted,
          fontSize: 16,
          fontWeight: '500',
          marginTop: 8,
          textAlign: 'center',
        },
        row: {
          alignItems: 'center',
          flexDirection: 'row',
          paddingHorizontal: 16,
          paddingVertical: 16,
          width: '100%',
        },
        rule: {
          backgroundColor: colors.border,
          height: StyleSheet.hairlineWidth,
          marginLeft: 16,
        },
        labelCol: {
          flex: 1,
          justifyContent: 'center',
          minWidth: 0,
          paddingRight: 12,
        },
        valueCol: {
          alignItems: 'flex-end',
          flexShrink: 1,
          justifyContent: 'center',
          maxWidth: '58%',
          minWidth: 0,
        },
        label: {
          color: colors.textMuted,
          fontSize: 16,
          fontWeight: '500',
        },
        value: {
          color: colors.text,
          fontFamily: FONT_FAMILIES.semibold,
          fontSize: 16,
          fontWeight: '600',
          textAlign: 'right',
        },
        services: {
          marginTop: 22,
          width: '100%',
        },
        servicesLabel: {
          color: colors.textMuted,
          fontSize: 13,
          fontWeight: '600',
          marginBottom: 8,
        },
        serviceName: {
          color: colors.text,
          fontSize: 16,
          fontWeight: '600',
          letterSpacing: -0.2,
        },
        addOn: {
          color: colors.textMuted,
          fontSize: 15,
          fontWeight: '500',
          marginTop: 4,
        },
        serviceBlock: {
          paddingVertical: 6,
        },
      }),
    [colors],
  );

  return (
    <BottomSheetModal
      fitContent
      showCloseButton
      showHeaderDivider={false}
      title=""
      visible={visible}
      onRequestClose={onRequestClose}
    >
      {detail ? (
        <View>
          <View style={styles.hero}>
            {detail.heroAmount ? (
              <AppText style={styles.amount}>{detail.heroAmount}</AppText>
            ) : null}
            {detail.caption ? <AppText style={styles.caption}>{detail.caption}</AppText> : null}
          </View>
          <SurfaceCard outlined padding="none">
            {detail.rows.map((row, index) => (
              <View key={row.label}>
                {index > 0 ? <View style={styles.rule} /> : null}
                <View style={styles.row}>
                  <View style={styles.labelCol}>
                    <AppText numberOfLines={1} style={styles.label}>
                      {row.label}
                    </AppText>
                  </View>
                  <View style={styles.valueCol}>
                    <AppText style={styles.value}>{row.value}</AppText>
                  </View>
                </View>
              </View>
            ))}
          </SurfaceCard>
          {detail.services.length > 0 ? (
            <View style={styles.services}>
              <AppText style={styles.servicesLabel}>
                {detail.services.length === 1 ? t('common.service') : t('nav.services')}
              </AppText>
              {detail.services.map((service, index) => (
                <View key={`${service.name}-${index}`} style={styles.serviceBlock}>
                  {service.name ? (
                    <AppText style={styles.serviceName}>{service.name}</AppText>
                  ) : null}
                  {service.addOns.map((addOn) => (
                    <AppText key={addOn} style={styles.addOn}>
                      {addOn}
                    </AppText>
                  ))}
                </View>
              ))}
            </View>
          ) : null}
        </View>
      ) : null}
    </BottomSheetModal>
  );
}
