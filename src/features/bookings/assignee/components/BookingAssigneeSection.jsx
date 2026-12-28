import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DetailsLeadRow, DetailsSectionCard, ValueNavRow } from '../../../../components/ui';
import { useBookingAssignees } from '../hooks/useBookingAssignees';
import { usePatchBookingAssignee } from '../hooks/usePatchBookingAssignee';
import { resolveAssigneeDetailsLabel } from '../utils/resolveAssigneeDetailsLabel';
import { BookingAssigneePickerSheet } from './BookingAssigneePickerSheet';

/**
 * @param {{
 *   bookingId?: string | null;
 *   assignedUserId?: string | null;
 *   bookingStatus?: string | null;
 *   embedded?: boolean;
 *   layout?: 'section' | 'meta';
 *   showDividerBelow?: boolean;
 *   canChangeAssignee?: boolean;
 *   selfUserId?: string | null;
 *   selfName?: string | null;
 * }} props
 */
export function BookingAssigneeSection({
  bookingId = null,
  assignedUserId = null,
  bookingStatus = null,
  embedded = false,
  layout = 'section',
  showDividerBelow = true,
  canChangeAssignee = true,
  selfUserId = null,
  selfName = null,
}) {
  const { t } = useTranslation();
  const assignees = useBookingAssignees();
  const patch = usePatchBookingAssignee(bookingId);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [pendingUserId, setPendingUserId] = useState(
    /** @type {string | null | undefined} */ (undefined),
  );

  const selectedUserId = pendingUserId === undefined ? assignedUserId : pendingUserId;
  const statusLower = String(bookingStatus ?? '').toLowerCase();
  const isLocked =
    statusLower === 'completed' ||
    statusLower === 'complete' ||
    statusLower === 'cancelled' ||
    statusLower === 'canceled';
  const canPick =
    Boolean(bookingId) &&
    !isLocked &&
    canChangeAssignee &&
    (layout === 'meta' || assignees.canAssign);
  const assignedLabel = assignees.labelFor(assignedUserId);
  const label = resolveAssigneeDetailsLabel({
    assignedUserId: selectedUserId,
    rosterLabel: assignees.labelFor(selectedUserId),
    selfUserId,
    selfName,
  });

  const row = useMemo(
    () => (
      <DetailsLeadRow
        accessibilityLabel={canPick ? t('bookings.changeAssignee') : t('bookings.assignee')}
        compact={embedded}
        icon="person"
        primary={label}
        showChevron={canPick}
        onPress={
          canPick
            ? () => {
                patch.resetAssignError();
                setSheetOpen(true);
              }
            : undefined
        }
      />
    ),
    [canPick, embedded, label, patch, t],
  );

  // The details list always shows Assigned to. Elsewhere, a solo shop only
  // keeps the row when a name is already on the job.
  if (layout !== 'meta') {
    if (assignees.isLoading && !assignees.canAssign) {
      return null;
    }
    if (!assignees.canAssign && !assignedLabel) {
      return null;
    }
  }

  async function handleSelect(userId) {
    const current = typeof assignedUserId === 'string' ? assignedUserId.trim() : '';
    const next = typeof userId === 'string' ? userId.trim() : '';
    if (current === next) {
      setSheetOpen(false);
      return;
    }
    setPendingUserId(userId ?? null);
    try {
      await patch.assignBooking(userId ?? null);
      setSheetOpen(false);
    } catch {
      // Error stays in the sheet so the member can pick again.
    } finally {
      setPendingUserId(undefined);
    }
  }

  const sheet = (
    <BookingAssigneePickerSheet
      errorMessage={patch.assignError}
      options={assignees.pickerOptions}
      saving={patch.isAssigning}
      selectedUserId={selectedUserId}
      visible={sheetOpen}
      onRequestClose={() => {
        if (patch.isAssigning) {
          return;
        }
        patch.resetAssignError();
        setSheetOpen(false);
      }}
      onSelect={(userId) => {
        void handleSelect(userId);
      }}
    />
  );

  if (layout === 'meta') {
    return (
      <>
        <ValueNavRow
          accessibilityHint={canPick ? t('bookings.edit.chooseAssigneeHint') : undefined}
          accessibilityLabel={
            canPick ? t('bookings.changeAssignee') : t('bookings.assignedToName', { name: label })
          }
          label={t('bookings.assignedTo')}
          showDividerBelow={showDividerBelow}
          value={label}
          onPress={
            canPick
              ? () => {
                  patch.resetAssignError();
                  setSheetOpen(true);
                }
              : undefined
          }
        />
        {sheet}
      </>
    );
  }

  if (embedded) {
    return (
      <>
        {row}
        {sheet}
      </>
    );
  }

  return (
    <>
      <DetailsSectionCard bodyPadding="roomy" title={t('bookings.assignee')}>
        {row}
      </DetailsSectionCard>
      {sheet}
    </>
  );
}
