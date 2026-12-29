import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppText } from '../../../../components/ui';
import { useTheme } from '../../../../theme';

/**
 * Quiet list meta: service count on the left, optional Reorder link on the right.
 */
export function ServiceCatalogMetaRow({
  countLabel,
  showReorder,
  disabled,
  onReorder,
  reorderAccessibilityLabel,
  reorderLabel,
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const resolvedReorderLabel =
    reorderLabel ?? t('services.reorder', { defaultValue: 'Reorder' });
  const resolvedReorderA11y =
    reorderAccessibilityLabel ?? t('services.reorderServices');

  if (!countLabel && !showReorder) return null;

  return (
    <View style={styles.row}>
      <View style={styles.countCol}>
        <AppText style={[styles.count, { color: colors.textMuted }]}>{countLabel}</AppText>
      </View>
      {showReorder ? (
        <Pressable
          accessibilityLabel={resolvedReorderA11y}
          accessibilityRole="button"
          disabled={disabled}
          hitSlop={{ bottom: 8, left: 8, right: 8, top: 8 }}
          onPress={onReorder}
          style={({ pressed }) => [
            styles.reorderHit,
            (pressed || disabled) && styles.reorderHitPressed,
          ]}
        >
          <View style={styles.reorderRow}>
            <Ionicons color={colors.textSecondary} name="swap-vertical-outline" size={15} />
            <AppText style={[styles.reorderLink, { color: colors.textSecondary }]}>
              {resolvedReorderLabel}
            </AppText>
          </View>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    marginTop: 0,
    minHeight: 22,
  },
  countCol: {
    flex: 1,
    minWidth: 0,
    marginRight: 12,
  },
  count: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: -0.1,
  },
  reorderHit: {
    paddingVertical: 2,
  },
  reorderRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 5,
  },
  reorderHitPressed: {
    opacity: 0.55,
  },
  reorderLink: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: -0.1,
    textDecorationLine: 'underline',
  },
});
