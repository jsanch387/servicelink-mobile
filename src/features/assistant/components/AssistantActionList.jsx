import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, SurfaceCard } from '../../../components/ui';
import { ROUTES } from '../../../routes/routes';
import { useTheme } from '../../../theme';
import { assistantSubjectForAction } from '../utils/assistantPrepare';

const CARD_PADDING = 16;
const CAPSULE_HEIGHT = 36;
const ICON_WELL = 36;

/**
 * One suggestion: a short observation, then the action the assistant has ready.
 * The first card carries the filled capsule. The next stays quiet.
 */
function AssistantActionCard({ icon, headline, detail, action, primary = false, onPress }) {
  const { colors } = useTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        card: {
          borderRadius: 16,
          padding: CARD_PADDING,
        },
        cardPressed: {
          backgroundColor: colors.buttonGhostPressed,
        },
        header: {
          alignItems: 'center',
          flexDirection: 'row',
          width: '100%',
        },
        copyCol: {
          flex: 1,
          minWidth: 0,
          paddingRight: 12,
        },
        iconWell: {
          alignItems: 'center',
          backgroundColor: colors.buttonSecondaryBg,
          borderRadius: 10,
          height: ICON_WELL,
          justifyContent: 'center',
          width: ICON_WELL,
        },
        headline: {
          color: colors.text,
          fontSize: 20,
          fontWeight: '600',
          letterSpacing: -0.4,
          lineHeight: 24,
        },
        detail: {
          color: colors.textMuted,
          fontSize: 14,
          fontWeight: '400',
          letterSpacing: -0.1,
          lineHeight: 18,
          marginTop: 2,
        },
        capsule: {
          alignSelf: 'flex-start',
          marginTop: 16,
        },
        face: {
          alignItems: 'center',
          backgroundColor: primary ? colors.buttonPrimaryBg : 'transparent',
          borderColor: primary ? 'transparent' : colors.borderStrong,
          borderRadius: CAPSULE_HEIGHT / 2,
          borderWidth: primary ? 0 : 1,
          height: CAPSULE_HEIGHT,
          justifyContent: 'center',
          paddingHorizontal: 16,
        },
        label: {
          color: primary ? colors.buttonPrimaryText : colors.text,
          fontSize: 15,
          fontWeight: '600',
          letterSpacing: -0.2,
        },
      }),
    [colors, primary],
  );

  return (
    <Pressable accessibilityLabel={action} accessibilityRole="button" onPress={onPress}>
      {({ pressed }) => (
        <SurfaceCard padding="none" style={[styles.card, pressed && styles.cardPressed]}>
          <View style={styles.header}>
            <View style={styles.copyCol}>
              <AppText style={styles.headline}>{headline}</AppText>
              <AppText style={styles.detail}>{detail}</AppText>
            </View>
            <View accessibilityElementsHidden style={styles.iconWell}>
              <Ionicons color={colors.text} name={icon} size={18} />
            </View>
          </View>
          <View style={styles.capsule}>
            <View style={styles.face}>
              <AppText style={styles.label}>{action}</AppText>
            </View>
          </View>
        </SurfaceCard>
      )}
    </Pressable>
  );
}

/**
 * @param {{ actions: Array<{ id: string; icon: string; headline: string; detail: string; action: string }> }} props
 */
export function AssistantActionList({ actions = [] }) {
  const navigation = useNavigation();

  const openAction = (actionId) => {
    const subject = assistantSubjectForAction(actionId);
    if (!subject) return;
    navigation.navigate(ROUTES.ASSISTANT_ACTION, { subject });
  };

  if (!actions.length) return null;

  return (
    <View style={styles.list}>
      {actions.map((item, index) => (
        <AssistantActionCard
          key={item.id}
          action={item.action}
          detail={item.detail}
          headline={item.headline}
          icon={item.icon}
          primary={index === 0}
          onPress={() => openAction(item.id)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 12,
  },
});
