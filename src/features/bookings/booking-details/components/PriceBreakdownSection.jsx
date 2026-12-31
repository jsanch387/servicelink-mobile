import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { DetailsSectionCard, Divider, LabelValueRow } from '../../../../components/ui';

/**
 * Single-job price breakdown. Multi-job visits use {@link BookingJobsSummarySection} instead.
 */
export function PriceBreakdownSection({ formattedPrice }) {
  const { t } = useTranslation();
  const styles = useMemo(
    () =>
      StyleSheet.create({
        dividerWrap: {
          marginBottom: 4,
          marginTop: 14,
        },
      }),
    [],
  );

  if (formattedPrice?.isMultiJob) {
    return null;
  }

  return (
    <DetailsSectionCard bodyPadding="roomy" title={t('bookings.priceBreakdown')}>
      <LabelValueRow label={t('common.service')} noTopMargin value={formattedPrice.servicePrice} />
      {formattedPrice.hasAddOns
        ? formattedPrice.addOns.map((item) => (
            <LabelValueRow
              key={item.id}
              label={item.name}
              labelPrefixIcon="add"
              value={item.priceLabel}
            />
          ))
        : null}
      {formattedPrice.hasDiscount && formattedPrice.discount ? (
        <LabelValueRow
          label={formattedPrice.discount.label}
          value={formattedPrice.discount.value}
        />
      ) : null}
      {formattedPrice.hasSessionFees
        ? formattedPrice.sessionFees.map((item) => (
            <LabelValueRow
              key={item.id}
              label={item.name}
              labelPrefixIcon="receipt-outline"
              value={item.priceLabel}
            />
          ))
        : null}
      {formattedPrice.hasSessionDiscounts
        ? formattedPrice.sessionDiscounts.map((item) => (
            <LabelValueRow key={item.id} label={item.name} value={item.priceLabel} />
          ))
        : null}
      <View style={styles.dividerWrap}>
        <Divider />
      </View>
      <LabelValueRow
        emphasize
        label={t('bookings.total')}
        noTopMargin
        value={formattedPrice.total}
      />
    </DetailsSectionCard>
  );
}
