import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, SurfaceCard } from '../../../../components/ui';
import { FONT_FAMILIES, useTheme } from '../../../../theme';
import { AddAnotherJobCard } from '../../create-appointment/components/AddAnotherJobCard';
import { formatUsdFromNumber } from '../../create-appointment/utils/priceLabelMath';

/**
 * @param {{
 *   jobs: Array<{
 *     localId?: string;
 *     serviceName?: string;
 *     selectedPricingOption?: { label?: string; priceLabel?: string; priceCents?: number } | null;
 *     selectedAddonRows?: Array<{ name?: string }>;
 *     vehicle?: { year?: string; make?: string; model?: string };
 *   }>;
 *   onSelectJob: (index: number) => void;
 *   heading?: string;
 *   subtext?: string;
 *   jobIndexes?: Array<number | { index: number; job?: object }> | null;
 *   canAddAnotherJob?: boolean;
 *   onAddAnotherJob?: () => void;
 * }} props
 */
export function EditAppointmentJobsList({
  jobs,
  onSelectJob,
  heading,
  subtext,
  jobIndexes = null,
  preferAddonSummary = false,
  canAddAnotherJob = false,
  onAddAnotherJob,
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const headingText = heading ?? t('bookings.edit.jobs');
  const subtextText = subtext ?? t('bookings.edit.tapJobServicePrice');
  const source = Array.isArray(jobs) ? jobs : [];
  const list =
    Array.isArray(jobIndexes) && jobIndexes.length > 0
      ? jobIndexes
          .map((entry) => {
            if (entry && typeof entry === 'object' && 'index' in entry) {
              return { job: entry.job ?? source[entry.index], index: entry.index };
            }
            const index = Number(entry);
            return { job: source[index], index };
          })
          .filter((item) => item.job)
      : source.map((job, index) => ({ job, index }));

  const styles = useMemo(
    () =>
      StyleSheet.create({
        section: {
          rowGap: 12,
        },
        header: {
          gap: 4,
          paddingBottom: 4,
          paddingTop: 4,
        },
        heading: {
          color: colors.text,
          fontFamily: FONT_FAMILIES.semibold,
          fontSize: 20,
          fontWeight: '600',
          letterSpacing: -0.35,
          lineHeight: 24,
        },
        subtext: {
          color: colors.textMuted,
          fontSize: 13,
          fontWeight: '400',
          letterSpacing: -0.05,
          lineHeight: 17,
        },
        stack: {
          gap: 10,
        },
        card: {
          backgroundColor: colors.cardSurface,
          borderColor: colors.border,
          borderRadius: 14,
          borderWidth: 1,
          overflow: 'hidden',
        },
        pressable: {
          paddingHorizontal: 14,
          paddingVertical: 14,
        },
        pressed: {
          backgroundColor: colors.buttonGhostPressed,
        },
        body: {
          gap: 8,
        },
        topRow: {
          alignItems: 'flex-start',
          flexDirection: 'row',
          gap: 12,
        },
        serviceCol: {
          flex: 1,
          gap: 2,
          minWidth: 0,
        },
        title: {
          color: colors.text,
          fontFamily: FONT_FAMILIES.semibold,
          fontSize: 16,
          fontWeight: '600',
          letterSpacing: -0.2,
        },
        option: {
          color: colors.textMuted,
          fontSize: 13,
          fontWeight: '500',
          letterSpacing: -0.05,
          lineHeight: 17,
        },
        price: {
          color: colors.text,
          fontSize: 15,
          fontWeight: '600',
          marginTop: 1,
        },
        bottomRow: {
          alignItems: 'center',
          flexDirection: 'row',
          gap: 12,
          minHeight: 22,
        },
        vehicle: {
          color: colors.textMuted,
          flex: 1,
          fontSize: 13,
          fontWeight: '500',
          letterSpacing: -0.05,
          lineHeight: 17,
          minWidth: 0,
        },
        chevronCol: {
          alignItems: 'center',
          height: 22,
          justifyContent: 'center',
          width: 18,
        },
      }),
    [colors],
  );

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <AppText style={styles.heading}>{headingText}</AppText>
        {subtextText ? <AppText style={styles.subtext}>{subtextText}</AppText> : null}
      </View>
      <View style={styles.stack}>
        {list.map(({ job, index }) => {
          const name =
            String(job.serviceName ?? '').trim() || t('bookings.create.jobN', { n: index + 1 });
          const option = String(job.selectedPricingOption?.label ?? '').trim();
          const showOption = Boolean(option && option !== 'Standard');
          const vehicleParts = [
            String(job.vehicle?.year ?? '').trim(),
            String(job.vehicle?.make ?? '').trim(),
            String(job.vehicle?.model ?? '').trim(),
          ].filter(Boolean);
          const vehicleLine = vehicleParts.join(' ');
          const priceLabel =
            job.selectedPricingOption?.priceLabel?.trim() ||
            formatUsdFromNumber((job.selectedPricingOption?.priceCents ?? 0) / 100);
          const addonCount = Array.isArray(job.selectedAddonRows)
            ? job.selectedAddonRows.length
            : 0;
          const addonLine =
            addonCount === 0
              ? t('bookings.edit.noAddons')
              : addonCount === 1
                ? String(job.selectedAddonRows[0]?.name ?? t('bookings.edit.oneAddon')).trim() ||
                  t('bookings.edit.oneAddon')
                : t('bookings.edit.nAddons', { count: addonCount });

          return (
            <SurfaceCard
              key={job.localId ?? `job-${index}`}
              outlined
              padding="none"
              style={styles.card}
            >
              <Pressable accessibilityRole="button" onPress={() => onSelectJob(index)}>
                {({ pressed }) => (
                  <View style={[styles.pressable, pressed && styles.pressed]}>
                    <View style={styles.body}>
                      <View style={styles.topRow}>
                        <View style={styles.serviceCol}>
                          <AppText numberOfLines={2} style={styles.title}>
                            {name}
                          </AppText>
                          {showOption ? (
                            <AppText numberOfLines={1} style={styles.option}>
                              {option}
                            </AppText>
                          ) : null}
                        </View>
                        <AppText style={styles.price}>{priceLabel}</AppText>
                      </View>
                      <View style={styles.bottomRow}>
                        <AppText numberOfLines={1} style={styles.vehicle}>
                          {preferAddonSummary ? addonLine : vehicleLine || addonLine}
                        </AppText>
                        <View style={styles.chevronCol}>
                          <Ionicons color={colors.textMuted} name="chevron-forward" size={18} />
                        </View>
                      </View>
                    </View>
                  </View>
                )}
              </Pressable>
            </SurfaceCard>
          );
        })}
        {canAddAnotherJob && onAddAnotherJob ? (
          <AddAnotherJobCard onPress={onAddAnotherJob} />
        ) : null}
      </View>
    </View>
  );
}
