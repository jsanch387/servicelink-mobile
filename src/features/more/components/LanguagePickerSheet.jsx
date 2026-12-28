import Ionicons from '@expo/vector-icons/Ionicons';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, BottomSheetModal } from '../../../components/ui';
import { APP_LANGUAGE_EN, APP_LANGUAGE_ES } from '../../../i18n';
import { useTheme } from '../../../theme';

function LanguageOption({ label, selected, onPress }) {
  const { colors, isDark } = useTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        root: {
          alignSelf: 'stretch',
          borderRadius: 14,
          overflow: 'hidden',
          width: '100%',
        },
        row: {
          alignItems: 'center',
          backgroundColor: isDark ? '#0e0e0e' : colors.shellElevated,
          borderColor: isDark ? 'rgba(255,255,255,0.08)' : colors.border,
          borderRadius: 14,
          borderWidth: 1,
          flexDirection: 'row',
          gap: 12,
          minHeight: 56,
          paddingHorizontal: 14,
          paddingVertical: 14,
          width: '100%',
        },
        rowPressed: {
          opacity: 0.88,
        },
        label: {
          color: colors.text,
          flex: 1,
          fontSize: 16,
          fontWeight: '600',
          letterSpacing: -0.2,
          minWidth: 0,
        },
        labelIdle: {
          color: colors.textMuted,
          fontWeight: '500',
        },
      }),
    [colors, isDark],
  );

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={onPress}
      style={styles.root}
    >
      {({ pressed }) => (
        <View style={[styles.row, pressed && styles.rowPressed]}>
          <Ionicons
            color={selected ? colors.accent : colors.textMuted}
            name={selected ? 'checkmark-circle' : 'ellipse-outline'}
            size={22}
          />
          <AppText numberOfLines={1} style={[styles.label, !selected && styles.labelIdle]}>
            {label}
          </AppText>
        </View>
      )}
    </Pressable>
  );
}

/**
 * Account language picker — English and Español as language names (not translated away).
 */
export function LanguagePickerSheet({ visible, language, onSelect, onRequestClose }) {
  const { t } = useTranslation();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        optionList: {
          gap: 10,
          paddingBottom: 8,
          paddingTop: 4,
          width: '100%',
        },
      }),
    [],
  );

  return (
    <BottomSheetModal
      fitContent
      showCloseButton
      showHeaderDivider
      title={t('account.chooseLanguage')}
      visible={visible}
      onRequestClose={onRequestClose}
    >
      <View style={styles.optionList}>
        <LanguageOption
          label={t('account.languageEnglish')}
          selected={language === APP_LANGUAGE_EN}
          onPress={() => onSelect(APP_LANGUAGE_EN)}
        />
        <LanguageOption
          label={t('account.languageSpanish')}
          selected={language === APP_LANGUAGE_ES}
          onPress={() => onSelect(APP_LANGUAGE_ES)}
        />
      </View>
    </BottomSheetModal>
  );
}
