import { StyleSheet, View } from 'react-native';
import { i18n } from '../../i18n';
import { BottomSheetModal } from './BottomSheetModal';
import { Button } from './Button';

/**
 * Shared tall bottom sheet for simple forms: `BottomSheetModal` + standard Cancel / primary actions.
 * Use for add-on, add-service style flows; feature screens pass fields as `children`.
 * Footer pins to the bottom of the sheet (`stickyFooter`). By default it stays
 * under the keyboard. Pass `liftFooterWithKeyboard` when Cancel / Continue
 * should sit above the keyboard while typing.
 * `onSecondaryPress` overrides the left button (e.g. Back in a stepper).
 */
export function FormBottomSheetModal({
  visible,
  onRequestClose,
  title,
  allowBackdropClose = false,
  sheetHeightPercent = 92,
  cancelTitle = i18n.t('common.cancel'),
  primaryTitle,
  primaryDisabled = false,
  primaryLoading = false,
  onPrimaryPress,
  onSecondaryPress,
  showHeaderDivider = true,
  liftFooterWithKeyboard = false,
  children,
}) {
  return (
    <BottomSheetModal
      allowBackdropClose={allowBackdropClose}
      footer={
        <View style={styles.actions}>
          <Button
            disabled={primaryLoading}
            fullWidth
            style={styles.actionBtn}
            title={cancelTitle}
            variant="secondary"
            onPress={onSecondaryPress ?? onRequestClose}
          />
          <Button
            disabled={primaryDisabled}
            fullWidth
            loading={primaryLoading}
            style={styles.actionBtn}
            title={primaryTitle}
            variant="surfaceLight"
            onPress={() => {
              void onPrimaryPress?.();
            }}
          />
        </View>
      }
      liftFooterWithKeyboard={liftFooterWithKeyboard}
      sheetHeightPercent={sheetHeightPercent}
      showHeaderDivider={showHeaderDivider}
      stickyFooter
      title={title}
      visible={visible}
      onRequestClose={onRequestClose}
    >
      {children}
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionBtn: {
    flex: 1,
  },
});
