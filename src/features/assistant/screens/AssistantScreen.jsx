import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useMemo } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { AppText, InlineCardError } from '../../../components/ui';
import { SCREEN_GUTTER } from '../../../constants/layout';
import { ROUTES } from '../../../routes/routes';
import { useTheme } from '../../../theme';
import { AssistantActionList } from '../components/AssistantActionList';
import { AssistantEmptyState } from '../components/AssistantEmptyState';
import { AssistantAskButton } from '../components/AssistantAskButton';
import { AssistantScreenSkeleton } from '../components/AssistantScreenSkeleton';
import { AssistantWelcomeModal } from '../components/AssistantWelcomeModal';
import { useAssistantToday } from '../hooks/useAssistantToday';
import { useAssistantWelcome } from '../hooks/useAssistantWelcome';

export function AssistantScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation();
  const { intro, actions, isPending, isRefreshing, errorMessage, refetch } = useAssistantToday();
  const welcome = useAssistantWelcome();
  const caughtUp = !errorMessage && actions.length === 0;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        root: {
          backgroundColor: colors.shell,
          flex: 1,
          position: 'relative',
        },
        scroll: {
          flex: 1,
        },
        body: {
          paddingHorizontal: SCREEN_GUTTER,
          paddingTop: 16,
        },
        bodyEmpty: {
          flexGrow: 1,
        },
        intro: {
          alignItems: 'center',
          flexDirection: 'row',
          marginBottom: 20,
          width: '100%',
        },
        icon: {
          alignItems: 'center',
          height: 24,
          justifyContent: 'center',
          marginRight: 10,
          width: 24,
        },
        introCopy: {
          flex: 1,
          justifyContent: 'center',
          minWidth: 0,
        },
        introText: {
          color: colors.text,
          fontSize: 16,
          fontWeight: '500',
          letterSpacing: -0.2,
          lineHeight: 22,
        },
        error: {
          marginBottom: 16,
        },
        composer: {
          paddingBottom: 12,
          paddingHorizontal: SCREEN_GUTTER,
          paddingTop: 8,
        },
      }),
    [colors],
  );

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={[styles.body, caughtUp && styles.bodyEmpty]}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            colors={[colors.accent]}
            onRefresh={refetch}
            refreshing={isRefreshing}
            tintColor={colors.accent}
          />
        }
        showsVerticalScrollIndicator={false}
        style={styles.scroll}
      >
        {isPending ? (
          <AssistantScreenSkeleton />
        ) : caughtUp ? (
          <AssistantEmptyState />
        ) : (
          <>
            <View style={styles.intro}>
              <View accessibilityElementsHidden style={styles.icon}>
                <MaterialCommunityIcons color={colors.text} name="robot-outline" size={22} />
              </View>
              <View style={styles.introCopy}>
                <AppText style={styles.introText}>{intro}</AppText>
              </View>
            </View>
            {errorMessage ? (
              <View style={styles.error}>
                <InlineCardError message={errorMessage} />
              </View>
            ) : null}
            <AssistantActionList actions={actions} />
          </>
        )}
      </ScrollView>
      <View style={styles.composer}>
        <AssistantAskButton onPress={() => navigation.navigate(ROUTES.ASSISTANT_CHAT)} />
      </View>
      <AssistantWelcomeModal visible={welcome.visible} onDismiss={welcome.dismiss} />
    </View>
  );
}
