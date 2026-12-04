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
  const vehicleLabel = String(vehicle ?? '').trim();
  const hasNotes = Boolean(String(notes ?? '').trim());
  const timeOnJob = String(actualDuration ?? '').trim();

  return (
    <DetailsSectionCard flush title="Details">
      {assignee}
      {timeOnJob ? (
        <ValueNavRow
          accessibilityLabel={`Time on job, ${timeOnJob}`}
          label="Time on job"
          showDividerBelow
          value={timeOnJob}
        />
      ) : null}
      {vehicleLabel ? <ValueNavRow label="Vehicle" showDividerBelow value={vehicleLabel} /> : null}
      {hasNotes && typeof onNotesPress === 'function' ? (
        <ValueNavRow
          accessibilityHint="View notes for this visit"
          accessibilityLabel="Notes"
          label="Notes"
          showDividerBelow
          onPress={onNotesPress}
        />
      ) : null}
      <ValueNavRow
        accessibilityHint="See texts and emails we sent your customer"
        accessibilityLabel="Texts and emails"
        label="Texts and emails"
        showDividerBelow={false}
        onPress={onActivityPress}
      />
    </DetailsSectionCard>
  );
}
