import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../../../components/ui';
import { SCREEN_GUTTER } from '../../../../constants/layout';
import { useTheme } from '../../../../theme';
import { getBookingLinkPreviewTabs } from '../../constants/bookingLinkPreviewTabs';

export function BookingLinkTabs({ activeTab, onChangeTab }) {
  useTranslation();
  const { colors } = useTheme();
  const tabs = getBookingLinkPreviewTabs();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        tabsRow: {
          borderBottomColor: colors.border,
          borderBottomWidth: 1,
          flexDirection: 'row',
          marginTop: 30,
          paddingHorizontal: SCREEN_GUTTER,
        },
        tab: {
          marginRight: 18,
          paddingBottom: 11,
          paddingTop: 2,
        },
        activeTab: {
          borderBottomColor: colors.text,
          borderBottomWidth: 2,
        },
        tabLabel: {
          color: colors.textMuted,
          fontSize: 13,
          fontWeight: '500',
        },
        activeTabLabel: {
          color: colors.textSecondary,
        },
      }),
    [colors],
  );

  return (
    <View style={styles.tabsRow}>
      {tabs.map((tab) => {
        const isActive = activeTab === tab.key;
        return (
          <Pressable
            key={tab.key}
            style={[styles.tab, isActive && styles.activeTab]}
            onPress={() => onChangeTab(tab.key)}
          >
            <AppText style={[styles.tabLabel, isActive && styles.activeTabLabel]}>
              {tab.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
