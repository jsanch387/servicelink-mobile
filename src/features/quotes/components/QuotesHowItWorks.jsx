import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet } from 'react-native';
import { AppText } from '../../../components/ui';
import { useTheme } from '../../../theme';
import { getQuotesHowItWorksCopy } from '../constants/quotesHowItWorksCopy';
import { QuotesHowItWorksSheet } from './QuotesHowItWorksSheet';

export function QuotesHowItWorks() {
  const { t } = useTranslation();
  const copy = getQuotesHowItWorksCopy();
  const [sheetVisible, setSheetVisible] = useState(false);
  const { colors } = useTheme();

  return (
    <>
      <Pressable
        accessibilityHint={t('quotes.howItWorksHint')}
        accessibilityLabel={copy.linkLabel}
        accessibilityRole="button"
        hitSlop={10}
        style={styles.linkHit}
        onPress={() => setSheetVisible(true)}
      >
        <AppText style={[styles.link, { color: colors.textSecondary }]}>{copy.linkLabel}</AppText>
      </Pressable>
      <QuotesHowItWorksSheet visible={sheetVisible} onRequestClose={() => setSheetVisible(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  linkHit: {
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
