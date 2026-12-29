import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { AppText, BottomSheetModal, Button, InlineCardError } from '../../../components/ui';
import { FONT_FAMILIES, useTheme } from '../../../theme';
import { getTeamMembersCopy } from '../constants/teamMembersCopy';

/**
 * Confirm remove — same copy as web. Caller owns the server action.
 */
export function RemoveTeamMemberSheet({
  member,
  isRemoving = false,
  errorMessage = null,
  onRequestClose,
  onConfirm,
}) {
  const { colors } = useTheme();
  useTranslation();
  const copy = getTeamMembersCopy();
  const visible = Boolean(member);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        copy: {
          gap: 16,
          paddingBottom: 8,
        },
        body: {
          color: colors.textMuted,
          fontSize: 14,
          fontWeight: '500',
          lineHeight: 22,
        },
        email: {
          color: colors.text,
          fontFamily: FONT_FAMILIES.semibold,
          fontSize: 15,
          letterSpacing: -0.2,
        },
        footer: {
          minHeight: 52,
          paddingTop: 8,
        },
        row: {
          flexDirection: 'row',
          gap: 10,
        },
        rowGrow: {
          flex: 1,
        },
      }),
    [colors],
  );

  return (
    <BottomSheetModal
      fitContent
      footer={
        <View style={styles.footer}>
          <View style={styles.row}>
            <View style={styles.rowGrow}>
              <Button
                disabled={isRemoving}
                fullWidth
                title={copy.cancelButton}
                variant="secondary"
                onPress={onRequestClose}
              />
            </View>
            <View style={styles.rowGrow}>
              <Button
                accessibilityHint={copy.removeA11y(member?.email)}
                accessibilityLabel={copy.removeConfirmButton}
                disabled={isRemoving}
                fullWidth
                loading={isRemoving}
                title={copy.removeConfirmButton}
                variant="danger"
                onPress={() => {
                  if (member && !isRemoving) onConfirm?.(member);
                }}
              />
            </View>
          </View>
        </View>
      }
      allowBackdropClose={!isRemoving}
      title={copy.removeSheetTitle}
      visible={visible}
      onRequestClose={isRemoving ? () => {} : onRequestClose}
    >
      <View style={styles.copy}>
        {errorMessage ? <InlineCardError message={errorMessage} /> : null}
        <AppText style={styles.body}>{copy.removeSheetBody}</AppText>
        {member?.email ? (
          <AppText numberOfLines={1} style={styles.email}>
            {member.email}
          </AppText>
        ) : null}
      </View>
    </BottomSheetModal>
  );
}
