import { useTranslation } from 'react-i18next';
import { DetailsSectionCard, ValueNavRow } from '../../../../components/ui';

/**
 * Assigned to, vehicle, notes, and texts — one grouped list.
 *
 * @param {object} props
 * @param {import('react').ReactNode} [props.assignee]
 * @param {string | null} [props.actualDuration] sealed visit length in words
 * @param {string} [props.vehicle]
 * @param {string} [props.notes]
 * @param {() => void} [props.onNotesPress]
 * @param {() => void} props.onActivityPress
 */
export function BookingDetailsMetaSection({
  assignee = null,
  actualDuration = null,
  vehicle = '',
  notes = '',
  onNotesPress,
  onActivityPress,
}) {
  const { t } = useTranslation();
  const vehicleLabel = String(vehicle ?? '').trim();
  const hasNotes = Boolean(String(notes ?? '').trim());
  const timeOnJob = String(actualDuration ?? '').trim();

  return (
    <DetailsSectionCard flush title={t('bookings.details')}>
      {assignee}
      {timeOnJob ? (
        <ValueNavRow
          accessibilityLabel={t('bookings.timeOnJobA11y', { time: timeOnJob })}
          label={t('bookings.timeOnJob')}
          showDividerBelow
          value={timeOnJob}
        />
      ) : null}
      {vehicleLabel ? (
        <ValueNavRow label={t('bookings.create.vehicle')} showDividerBelow value={vehicleLabel} />
      ) : null}
      {hasNotes && typeof onNotesPress === 'function' ? (
        <ValueNavRow
          accessibilityHint={t('bookings.viewNotes')}
          accessibilityLabel={t('bookings.create.notes')}
          label={t('bookings.create.notes')}
          showDividerBelow
          onPress={onNotesPress}
        />
      ) : null}
      <ValueNavRow
        accessibilityHint={t('bookings.seeTextsAndEmails')}
        accessibilityLabel={t('bookings.textsAndEmails')}
        label={t('bookings.textsAndEmails')}
        showDividerBelow={false}
        onPress={onActivityPress}
      />
    </DetailsSectionCard>
  );
}
