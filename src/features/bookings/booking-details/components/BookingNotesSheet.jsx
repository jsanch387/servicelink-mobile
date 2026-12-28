import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import {
  AppText,
  BottomSheetModal,
  Button,
  InlineCardError,
  SurfaceTextField,
} from '../../../../components/ui';
import { useTheme } from '../../../../theme';
import { BOOKING_NOTES_MAX_LENGTH } from '../api/updateBookingNotes';

/**
 * Visit notes. Existing notes open for reading; Edit switches to the field.
 * An empty visit opens ready to type.
 *
 * @param {{
 *   visible: boolean;
 *   notes?: string;
 *   readOnly?: boolean;
 *   saving?: boolean;
 *   errorMessage?: string | null;
 *   onRequestClose: () => void;
 *   onSave: (notes: string) => void;
 * }} props
 */
export function BookingNotesSheet({
  visible,
  notes = '',
  readOnly = false,
  saving = false,
  errorMessage = null,
  onRequestClose,
  onSave,
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const stored = String(notes ?? '').trim();
  const [draft, setDraft] = useState(stored);
  const [editing, setEditing] = useState(!readOnly && stored.length === 0);
  const wasVisible = useRef(false);
  const trimmed = draft.trim();
  const unchanged = trimmed === stored;

  useEffect(() => {
    if (visible && !wasVisible.current) {
      setDraft(stored);
      setEditing(!readOnly && stored.length === 0);
    }
    wasVisible.current = visible;
  }, [readOnly, stored, visible]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        errorWrap: {
          marginBottom: 12,
        },
        body: {
          color: colors.text,
          fontSize: 16,
          letterSpacing: -0.2,
          lineHeight: 24,
        },
        input: {
          minHeight: 140,
        },
        footer: {
          paddingTop: 4,
        },
        actions: {
          flexDirection: 'row',
          gap: 10,
        },
        actionCell: {
          flex: 1,
        },
      }),
    [colors],
  );

  const save = () => {
    if (unchanged || saving) {
      if (unchanged) onRequestClose();
      return;
    }
    onSave(trimmed);
  };

  const cancelEdit = () => {
    if (saving) return;
    setDraft(stored);
    setEditing(false);
  };

  const footer = readOnly ? null : editing ? (
    stored ? (
      <View style={styles.actions}>
        <View style={styles.actionCell}>
          <Button
            disabled={saving}
            fullWidth
            title={t('common.cancel')}
            variant="secondary"
            onPress={cancelEdit}
          />
        </View>
        <View style={styles.actionCell}>
          <Button
            disabled={saving || unchanged}
            fullWidth
            loading={saving}
            title={t('common.save')}
            onPress={save}
          />
        </View>
      </View>
    ) : (
      <Button
        disabled={saving || unchanged}
        fullWidth
        loading={saving}
        title={t('common.save')}
        onPress={save}
      />
    )
  ) : (
    <Button
      fullWidth
      title={t('common.edit')}
      variant="secondary"
      onPress={() => setEditing(true)}
    />
  );

  return (
    <BottomSheetModal
      allowBackdropClose={!saving}
      footer={footer ? <View style={styles.footer}>{footer}</View> : null}
      showCloseButton={!saving}
      stickyFooter
      title={t('bookings.create.notes')}
      visible={visible}
      onRequestClose={saving ? () => {} : onRequestClose}
    >
      {errorMessage ? (
        <View style={styles.errorWrap}>
          <InlineCardError message={errorMessage} />
        </View>
      ) : null}
      {editing ? (
        <SurfaceTextField
          autoCapitalize="sentences"
          autoFocus
          compact
          maxLength={BOOKING_NOTES_MAX_LENGTH}
          multiline
          placeholder={t('bookings.addNotesForVisit')}
          style={styles.input}
          value={draft}
          onChangeText={setDraft}
        />
      ) : (
        <AppText selectable style={styles.body}>
          {stored || t('bookings.noNotesForVisit')}
        </AppText>
      )}
    </BottomSheetModal>
  );
}
