import Ionicons from '@expo/vector-icons/Ionicons';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, BottomSheetModal } from '../../../components/ui';
import { APP_LANGUAGE_EN, APP_LANGUAGE_ES } from '../../../i18n';
import { useTheme } from '../../../theme';
import { fireSelectionHaptic } from '../../../utils/feedbackHaptics';

const CHECK_W = 22;

function LanguageOptionRow({ label, selected, onPress }) {
  const { colors } = useTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        root: {
          alignSelf: 'stretch',
          width: '100%',
        },
        row: {
          alignItems: 'center',
          flexDirection: 'row',
          minHeight: 52,
          paddingVertical: 12,
          width: '100%',
        },
        pressed: {
          opacity: 0.72,
        },
        labelCol: {
          flex: 1,
          justifyContent: 'center',
          minWidth: 0,
        },
        label: {
          color: colors.text,
          fontSize: 16,
          fontWeight: '600',
          letterSpacing: -0.2,
        },
        checkCol: {
          alignItems: 'center',
          height: CHECK_W,
          justifyContent: 'center',
          marginLeft: 12,
          width: CHECK_W,
        },
      }),
    [colors],
  );

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected, selected }}
      onPress={onPress}
      style={styles.root}
    >
      {({ pressed }) => (
        <View style={[styles.row, pressed && styles.pressed]}>
          <View style={styles.labelCol}>
            <AppText numberOfLines={1} style={styles.label}>
              {label}
            </AppText>
          </View>
          <View style={styles.checkCol}>
            <Ionicons
              color={selected ? colors.text : colors.textMuted}
              name={selected ? 'checkmark-circle' : 'ellipse-outline'}
              size={22}
            />
          </View>
        </View>
      )}
    </Pressable>
  );
}

/**
 * App language picker — English and Español as language names (not translated away).
 */
export function LanguagePickerSheet({ visible, language, onSelect, onRequestClose }) {
  const { t } = useTranslation();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        list: {
          paddingBottom: 8,
          paddingTop: 4,
          width: '100%',
        },
      }),
    [],
  );

  const choose = (next) => {
    fireSelectionHaptic();
    onSelect(next);
  };

  return (
    <BottomSheetModal
      fitContent
      showCloseButton
      showHeaderDivider
      title={t('account.chooseLanguage')}
      visible={visible}
      onRequestClose={onRequestClose}
    >
      <View accessibilityRole="radiogroup" style={styles.list}>
        <LanguageOptionRow
          label={t('account.languageEnglish')}
          selected={language === APP_LANGUAGE_EN}
          onPress={() => choose(APP_LANGUAGE_EN)}
        />
        <LanguageOptionRow
          label={t('account.languageSpanish')}
          selected={language === APP_LANGUAGE_ES}
          onPress={() => choose(APP_LANGUAGE_ES)}
        />
      </View>
    </BottomSheetModal>
  );
}
