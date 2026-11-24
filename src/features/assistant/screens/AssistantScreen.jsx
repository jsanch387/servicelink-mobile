import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/ui';
import { SCREEN_GUTTER } from '../../../constants/layout';
import { ROUTES } from '../../../routes/routes';
import { useTheme } from '../../../theme';
import { AssistantActionList } from '../components/AssistantActionList';
import { AssistantAskButton } from '../components/AssistantAskButton';
import { ASSISTANT_INTRO } from '../constants/assistantCopy';

export function AssistantScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        root: {
          backgroundColor: colors.shell,
          flex: 1,
        },
        body: {
          paddingHorizontal: SCREEN_GUTTER,
          paddingTop: 16,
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
        spacer: {
          flex: 1,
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
      <View style={styles.body}>
        <View style={styles.intro}>
          <View accessibilityElementsHidden style={styles.icon}>
            <MaterialCommunityIcons color={colors.text} name="robot-outline" size={22} />
          </View>
          <View style={styles.introCopy}>
            <AppText style={styles.introText}>{ASSISTANT_INTRO}</AppText>
          </View>
        </View>
        <AssistantActionList />
      </View>
      <View style={styles.spacer} />
      <View style={styles.composer}>
        <AssistantAskButton onPress={() => navigation.navigate(ROUTES.ASSISTANT_CHAT)} />
      </View>
    </View>
  );
}
