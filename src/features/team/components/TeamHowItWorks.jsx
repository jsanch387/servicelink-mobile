import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/ui';
import { useTheme } from '../../../theme';
import { getTeamHowItWorksCopy } from '../constants/teamHowItWorksCopy';
import { TeamHowItWorksSheet } from './TeamHowItWorksSheet';

export function TeamHowItWorks() {
  const { t } = useTranslation();
  const [sheetVisible, setSheetVisible] = useState(false);
  const { colors } = useTheme();
  const copy = getTeamHowItWorksCopy();

  return (
    <>
      <Pressable
        accessibilityHint={t('team.howItWorksHint')}
        accessibilityLabel={copy.linkLabel}
        accessibilityRole="button"
        hitSlop={10}
        onPress={() => setSheetVisible(true)}
      >
        {({ pressed }) => (
          <View style={styles.linkHit}>
            <AppText
              style={[styles.link, { color: colors.textSecondary, opacity: pressed ? 0.7 : 1 }]}
            >
              {copy.linkLabel}
            </AppText>
          </View>
        )}
      </Pressable>
      <TeamHowItWorksSheet visible={sheetVisible} onRequestClose={() => setSheetVisible(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  linkHit: {
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  link: {
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
});
