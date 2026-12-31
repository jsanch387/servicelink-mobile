import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { AppText, DetailsSectionCard, ValueNavRow } from '../../../../components/ui';
import { useTheme } from '../../../../theme';
import { openMapsToAddress } from '../../../../utils/openMapsToAddress';
import { isValidCalendarYyyyMmDd } from '../../../quotes/utils/formatScheduledDateDisplay';
import { BookingCustomerCard } from '../../booking-details/components/BookingCustomerCard';
import { BookingDetailsHero } from '../../booking-details/components/BookingDetailsHero';
import { BookingJobsSummarySection } from '../../booking-details/components/BookingJobsSummarySection';
import { BookingLocationCard } from '../../booking-details/components/BookingLocationCard';
import {
  formatHeadlineDate,
  formatTimeRange,
} from '../../booking-details/utils/formatBookingScheduleHeadline';
import { formatTaxLineLabel } from '../../../payments/utils/taxRateModel';
import { AddAnotherJobCard } from '../components/AddAnotherJobCard';
import { ReviewRequireDepositToggle } from '../components/ReviewRequireDepositToggle';
import { SwipeToDeleteRow } from '../components/SwipeToDeleteRow';
import { SwipeToRemoveJobTip } from '../components/SwipeToRemoveJobTip';
import { CREATE_APPOINTMENT_LOCATION_SHOP } from '../utils/createAppointmentServiceLocation';
import { formatBookingDurationMinutes } from '../utils/createFlowDuration';
import {
  formatAppointmentAddressSingleLine,
  formatLocationCardLines,
} from '../utils/formatAppointmentAddress';
import {
  formatUsdFromCents,
  formatUsdFromNumber,
  parsePriceLabelToUsd,
} from '../utils/priceLabelMath';
import { parseTime12hToMinutes } from '../utils/scheduleTimeMath';
import {
  hasSeenSwipeToRemoveJobTip,
  markSwipeToRemoveJobTipSeen,
} from '../utils/swipeToRemoveJobTipStorage';

/**
 * Local start instant for the same headline and time range as booking details.
 *
 * @param {string | null | undefined} dateKey
 * @param {string | null | undefined} time12h
 * @returns {number | null}
 */
function reviewStartMs(dateKey, time12h) {
  if (!isValidCalendarYyyyMmDd(dateKey)) return null;
  const [year, month, day] = String(dateKey).split('-').map(Number);
  const minutes = parseTime12hToMinutes(time12h);
  const hours = minutes == null ? 0 : Math.floor(minutes / 60);
  const mins = minutes == null ? 0 : minutes % 60;
  return new Date(year, month - 1, day, hours, mins).getTime();
}

/**
 * @param {{
 *   jobs?: Array<{
 *     localId?: string;
 *     serviceName: string;
 *     optionLabel?: string;
 *     priceLabel: string;
 *     vehicleLine?: string;
 *     addonRows?: Array<{ id?: unknown; name?: string; priceLabel?: string; price?: string | number }>;
 *   }>;
 *   selectedService: { name?: string; durationLabel?: string; priceLabel?: string } | null;
 *   selectedPricingOption: { label: string; durationLabel: string; priceLabel: string } | null;
 *   serviceAddons: Array<{ id: string; name: string; priceLabel?: string; price?: string | number }>;
 *   selectedAddonIds: string[];
 *   selectedDateKey: string | null;
 *   selectedTime: string | null;
 *   customer: { fullName: string; email?: string; phone: string };
 *   address: { street: string; unit: string; city: string; state: string; zip: string };
 *   appointmentLocationType?: 'mobile' | 'shop' | null;
 *   vehicle: { year: string; make: string; model: string };
 *   notes: string;
 *   totalDurationMinutes: number;
 *   availableSaleDiscount?: {
 *     lineLabel: string;
 *     discountLabel?: string;
 *     discountCents: number;
 *     totalCents: number;
 *     subtotalCents: number;
 *   } | null;
 *   applySaleDiscount?: boolean;
 *   onToggleApplySaleDiscount?: () => void;
 *   appliedSaleDiscount?: {
 *     lineLabel: string;
 *     discountCents: number;
 *     totalCents: number;
 *     subtotalCents: number;
 *   } | null;
 *   canAddAnotherJob?: boolean;
 *   onAddAnotherJob?: () => void;
 *   addAnotherJobDisabled?: boolean;
 *   onRemoveJob?: (localId: string) => void;
 *   isMembershipVisit?: boolean;
 *   priceAfterDiscountCents?: number;
 *   taxCents?: number;
 *   taxRateBps?: number | null;
 *   showRequireDeposit?: boolean;
 *   requireDeposit?: boolean;
 *   onRequireDepositChange?: (next: boolean) => void;
 *   requireDepositDisabled?: boolean;
 *   requireDepositPreviewCents?: number;
 *   requireDepositLockReason?: string | null;
 * }} props
 */
export function ReviewStep({
  jobs: jobsProp,
  selectedService,
  selectedPricingOption,
  serviceAddons,
  selectedAddonIds,
  selectedDateKey,
  selectedTime,
  customer,
  address,
  appointmentLocationType,
  vehicle,
  notes,
  totalDurationMinutes,
  availableSaleDiscount = null,
  applySaleDiscount = false,
  onToggleApplySaleDiscount,
  appliedSaleDiscount = null,
  canAddAnotherJob = false,
  onAddAnotherJob,
  addAnotherJobDisabled = false,
  onRemoveJob,
  isMembershipVisit = false,
  priceAfterDiscountCents = 0,
  taxCents = 0,
  taxRateBps = null,
  showRequireDeposit = false,
  requireDeposit = false,
  onRequireDepositChange,
  requireDepositDisabled = false,
  requireDepositPreviewCents = 0,
  requireDepositLockReason = null,
}) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const [swipeTipVisible, setSwipeTipVisible] = useState(false);

  const fallbackAddonRows = useMemo(() => {
    const idSet = new Set((selectedAddonIds ?? []).map(String));
    return (serviceAddons ?? []).filter((addon) => idSet.has(String(addon.id)));
  }, [serviceAddons, selectedAddonIds]);

  const fallbackVehicleLine = useMemo(() => {
    const parts = [vehicle.year?.trim(), vehicle.make?.trim(), vehicle.model?.trim()].filter(
      Boolean,
    );
    return parts.length ? parts.join(' ') : '';
  }, [vehicle.year, vehicle.make, vehicle.model]);

  const jobs = useMemo(() => {
    if (Array.isArray(jobsProp) && jobsProp.length > 0) return jobsProp;
    return [
      {
        localId: 'current',
        serviceName: selectedService?.name?.trim() || '—',
        optionLabel: selectedPricingOption?.label?.trim() || '',
        priceLabel:
          selectedPricingOption?.priceLabel?.trim() || selectedService?.priceLabel?.trim() || '—',
        vehicleLine: fallbackVehicleLine,
        addonRows: fallbackAddonRows,
      },
    ];
  }, [
    jobsProp,
    selectedService?.name,
    selectedService?.priceLabel,
    selectedPricingOption?.label,
    selectedPricingOption?.priceLabel,
    fallbackVehicleLine,
    fallbackAddonRows,
  ]);

  const subtotalUsd = useMemo(
    () =>
      jobs.reduce((sum, job) => {
        const base = parsePriceLabelToUsd(job.priceLabel);
        const addons = (job.addonRows ?? []).reduce(
          (addonSum, addon) => addonSum + parsePriceLabelToUsd(addon.priceLabel ?? addon.price),
          0,
        );
        return sum + base + addons;
      }, 0),
    [jobs],
  );

  const availableDiscountUsd = availableSaleDiscount
    ? Math.max(0, (availableSaleDiscount.discountCents ?? 0) / 100)
    : 0;
  const showSaleOptIn = Boolean(availableSaleDiscount && availableDiscountUsd > 0);
  const discountUsd = appliedSaleDiscount
    ? Math.max(0, (appliedSaleDiscount.discountCents ?? 0) / 100)
    : 0;
  const showTaxLine = !isMembershipVisit && taxCents > 0;
  const taxLineLabel = formatTaxLineLabel(taxRateBps);
  const subtotalCents = Math.round(subtotalUsd * 100);
  const totalCents = showTaxLine
    ? priceAfterDiscountCents + taxCents
    : appliedSaleDiscount
      ? Math.max(0, appliedSaleDiscount.totalCents ?? 0)
      : subtotalCents;
  const showSubtotal = showTaxLine || discountUsd > 0;

  const summaryJobs = useMemo(
    () =>
      jobs.map((job, index) => ({
        id: job.localId || `job-${index}`,
        serviceName: job.serviceName,
        pricingOption: job.optionLabel,
        vehicleLine: job.vehicleLine,
        servicePriceLabel: job.priceLabel,
        addOns: (job.addonRows ?? []).map((addon, addonIndex) => ({
          id: addon.id ?? `${index}-addon-${addonIndex}`,
          name: addon.name,
          priceLabel: formatUsdFromNumber(parsePriceLabelToUsd(addon.priceLabel ?? addon.price)),
        })),
      })),
    [jobs],
  );

  const formattedPrice = useMemo(
    () => ({
      showSubtotal,
      subtotal: formatUsdFromCents(subtotalCents),
      hasDiscount: Boolean(appliedSaleDiscount && discountUsd > 0),
      discount:
        appliedSaleDiscount && discountUsd > 0
          ? {
              label: appliedSaleDiscount.lineLabel,
              value: `−${formatUsdFromCents(appliedSaleDiscount.discountCents)}`,
            }
          : null,
      hasTax: showTaxLine,
      tax: showTaxLine
        ? {
            label: taxLineLabel,
            value: formatUsdFromCents(taxCents, { forceCents: true }),
          }
        : null,
      total: formatUsdFromCents(totalCents, { forceCents: showTaxLine }),
    }),
    [
      appliedSaleDiscount,
      discountUsd,
      showSubtotal,
      showTaxLine,
      subtotalCents,
      taxCents,
      taxLineLabel,
      totalCents,
    ],
  );

  const locationLines = useMemo(() => formatLocationCardLines(address), [address]);
  const fullAddress = useMemo(() => formatAppointmentAddressSingleLine(address), [address]);
  const showAddressSection =
    appointmentLocationType !== CREATE_APPOINTMENT_LOCATION_SHOP &&
    Boolean(String(locationLines.primary ?? '').trim());
  const notesTrimmed = (notes ?? '').trim();
  const email = String(customer.email ?? '').trim();
  const customerName = String(customer.fullName ?? '').trim();
  const customerPhone = String(customer.phone ?? '').trim();
  const showCustomerSection = Boolean(customerName || customerPhone);
  const multiJob = jobs.length > 1;
  const canRemoveJobs = multiJob && typeof onRemoveJob === 'function';

  useEffect(() => {
    if (!canRemoveJobs) return undefined;
    let cancelled = false;
    void (async () => {
      const seen = await hasSeenSwipeToRemoveJobTip();
      if (!cancelled && !seen) setSwipeTipVisible(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [canRemoveJobs]);

  async function dismissSwipeTip() {
    setSwipeTipVisible(false);
    await markSwipeToRemoveJobTipSeen();
  }

  const startMs = reviewStartMs(selectedDateKey, selectedTime);
  const hasClock = parseTime12hToMinutes(selectedTime) != null;
  const headlineDate = startMs != null ? formatHeadlineDate(startMs) : '';
  const timeRange =
    startMs != null && hasClock ? formatTimeRange(startMs, totalDurationMinutes) : '';
  const durationDisplay = formatBookingDurationMinutes(totalDurationMinutes);
  const durationLine = durationDisplay === t('bookings.durationNotSet') ? '' : durationDisplay;
  const scheduleSubtitle = [timeRange, durationLine].filter(Boolean).join(' · ');

  const handleOpenMaps = useCallback(() => {
    void openMapsToAddress(fullAddress);
  }, [fullAddress]);

  const wrapJob = useCallback(
    (node, _job, index) => {
      const source = jobs[index];
      return (
        <SwipeToDeleteRow
          accessibilityLabel={t('bookings.create.removeName', {
            name: source?.serviceName || t('bookings.edit.job'),
          })}
          enabled={Boolean(canRemoveJobs && source?.localId)}
          onDeletePress={({ close }) => {
            if (!onRemoveJob || !source?.localId) return;
            const name =
              String(source.serviceName ?? '').trim() ||
              t('bookings.create.jobN', { n: index + 1 });
            Alert.alert(
              t('bookings.create.removeFromVisitTitle'),
              t('bookings.create.removeFromVisitBody', { name }),
              [
                {
                  text: t('common.cancel'),
                  style: 'cancel',
                  onPress: () => close?.(),
                },
                {
                  text: t('common.remove'),
                  style: 'destructive',
                  onPress: () => onRemoveJob(source.localId),
                },
              ],
            );
          }}
        >
          {node}
        </SwipeToDeleteRow>
      );
    },
    [canRemoveJobs, jobs, onRemoveJob, t],
  );

  const styles = useMemo(
    () =>
      StyleSheet.create({
        reviewRoot: {
          gap: 22,
        },
        saleOptInPress: {
          alignItems: 'center',
          alignSelf: 'flex-start',
          flexDirection: 'row',
          gap: 8,
          marginTop: 10,
          paddingHorizontal: 2,
          paddingVertical: 2,
        },
        saleOptInBox: {
          alignItems: 'center',
          borderRadius: 5,
          borderWidth: 1.5,
          height: 18,
          justifyContent: 'center',
          width: 18,
        },
        saleOptInLabel: {
          color: colors.textMuted,
          flexShrink: 1,
          fontSize: 13,
          fontWeight: '500',
        },
        notesRow: {
          paddingHorizontal: 16,
          paddingVertical: 13,
          width: '100%',
        },
        notesLabel: {
          color: colors.text,
          fontSize: 16,
          letterSpacing: -0.2,
        },
        notesBody: {
          color: colors.textMuted,
          fontSize: 15,
          fontStyle: notesTrimmed ? 'normal' : 'italic',
          letterSpacing: -0.15,
          lineHeight: 21,
          marginTop: 4,
        },
      }),
    [colors.text, colors.textMuted, notesTrimmed],
  );

  return (
    <>
      <View style={styles.reviewRoot}>
        {headlineDate ? (
          <BookingDetailsHero date={headlineDate} showStatus={false} subtitle={scheduleSubtitle} />
        ) : null}

        <View>
          <BookingJobsSummarySection
            formattedPrice={formattedPrice}
            isMembershipVisit={isMembershipVisit}
            jobs={summaryJobs}
            sharedVehicle={jobs.length === 1 ? fallbackVehicleLine : ''}
            showPricingOption
            wrapJob={wrapJob}
          />
          {showSaleOptIn && onToggleApplySaleDiscount ? (
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: Boolean(applySaleDiscount) }}
              hitSlop={8}
              style={styles.saleOptInPress}
              onPress={onToggleApplySaleDiscount}
            >
              <View
                style={[
                  styles.saleOptInBox,
                  {
                    backgroundColor: applySaleDiscount
                      ? (colors.buttonPrimaryBg ?? '#ffffff')
                      : 'transparent',
                    borderColor: applySaleDiscount
                      ? (colors.buttonPrimaryBg ?? '#ffffff')
                      : colors.borderStrong,
                  },
                ]}
              >
                {applySaleDiscount ? (
                  <Ionicons
                    color={colors.buttonPrimaryText ?? '#000000'}
                    name="checkmark"
                    size={12}
                  />
                ) : null}
              </View>
              <AppText numberOfLines={1} style={styles.saleOptInLabel}>
                {t('bookings.create.applySale', {
                  label: availableSaleDiscount.discountLabel || availableSaleDiscount.lineLabel,
                })}
              </AppText>
            </Pressable>
          ) : null}
        </View>

        {showRequireDeposit && !isMembershipVisit ? (
          <ReviewRequireDepositToggle
            disabled={requireDepositDisabled}
            lockReason={requireDepositLockReason}
            previewCents={requireDepositPreviewCents}
            value={requireDeposit}
            onValueChange={onRequireDepositChange}
          />
        ) : null}

        {showAddressSection ? (
          <BookingLocationCard
            location={{
              address: fullAddress,
              primary: locationLines.primary,
              secondary: locationLines.secondary,
            }}
            onOpenMaps={handleOpenMaps}
          />
        ) : null}

        {showCustomerSection ? (
          <BookingCustomerCard
            customer={{
              name: customerName,
              phone: customerPhone,
            }}
          />
        ) : null}

        <DetailsSectionCard flush title={t('bookings.details')}>
          {email ? <ValueNavRow label={t('common.email')} showDividerBelow value={email} /> : null}
          <View style={styles.notesRow}>
            <AppText style={styles.notesLabel}>{t('bookings.create.notes')}</AppText>
            <AppText style={styles.notesBody}>{notesTrimmed || t('bookings.create.none')}</AppText>
          </View>
        </DetailsSectionCard>

        {canAddAnotherJob && onAddAnotherJob ? (
          <AddAnotherJobCard disabled={addAnotherJobDisabled} onPress={onAddAnotherJob} />
        ) : null}
      </View>
      <SwipeToRemoveJobTip visible={swipeTipVisible} onDismiss={dismissSwipeTip} />
    </>
  );
}
