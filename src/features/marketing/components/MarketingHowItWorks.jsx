import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet } from 'react-native';
import { AppText } from '../../../components/ui';
import { useTheme } from '../../../theme';
import {
  getPromoCodesHowItWorksCopy,
  getSalesHowItWorksCopy,
} from '../constants/marketingHowItWorksCopy';
import { MarketingHowItWorksSheet } from './MarketingHowItWorksSheet';

/**
 * @param {{ isPromosTab: boolean }} props
 */
export function MarketingHowItWorks({ isPromosTab }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [sheetVisible, setSheetVisible] = useState(false);
  const linkLabel = isPromosTab
    ? getPromoCodesHowItWorksCopy().linkLabel
    : getSalesHowItWorksCopy().linkLabel;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        link: {
          marginTop: 16,
          paddingHorizontal: 8,
          paddingVertical: 6,
        },
        linkText: {
          color: colors.textSecondary,
          fontSize: 15,
          fontWeight: '600',
          textAlign: 'center',
          textDecorationLine: 'underline',
        },
      }),
    [colors],
  );

  return (
    <>
      <Pressable
        accessibilityHint={
          isPromosTab ? t('marketing.howPromoCodesHint') : t('marketing.howSalesHint')
        }
        accessibilityRole="button"
        style={styles.link}
        onPress={() => setSheetVisible(true)}
      >
        <AppText style={styles.linkText}>{linkLabel}</AppText>
      </Pressable>
      <MarketingHowItWorksSheet
        isPromosTab={isPromosTab}
        visible={sheetVisible}
        onRequestClose={() => setSheetVisible(false)}
      />
    </>
  );
}
