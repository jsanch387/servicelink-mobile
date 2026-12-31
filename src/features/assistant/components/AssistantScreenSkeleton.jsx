import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { SkeletonBox, SurfaceCard } from '../../../components/ui';
import { getAssistantCopy } from '../constants/assistantCopy';

const CARD_PADDING = 16;
const ICON_WELL = 36;
const CAPSULE_HEIGHT = 36;

function AssistantCardSkeleton() {
  return (
    <SurfaceCard padding="none" style={styles.card}>
      <View style={styles.header}>
        <View style={styles.copyCol}>
          <SkeletonBox borderRadius={8} height={20} pulse width={140} />
          <SkeletonBox borderRadius={6} height={14} pulse style={styles.detail} width={180} />
        </View>
        <SkeletonBox borderRadius={10} height={ICON_WELL} pulse width={ICON_WELL} />
      </View>
      <SkeletonBox
        borderRadius={CAPSULE_HEIGHT / 2}
        height={CAPSULE_HEIGHT}
        pulse
        style={styles.capsule}
        width={148}
      />
    </SurfaceCard>
  );
}

/** Placeholder for the intro line and the two summary cards. */
export function AssistantScreenSkeleton() {
  useTranslation();
  const copy = getAssistantCopy();
  return (
    <View accessibilityLabel={copy.loadingAssistant} accessibilityRole="progressbar">
      <View style={styles.intro}>
        <SkeletonBox borderRadius={6} height={22} pulse width={22} />
        <View style={styles.introLine}>
          <SkeletonBox borderRadius={6} height={16} pulse width="78%" />
        </View>
      </View>
      <View style={styles.list}>
        <AssistantCardSkeleton />
        <AssistantCardSkeleton />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: CARD_PADDING,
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
  detail: {
    marginTop: 2,
  },
  capsule: {
    marginTop: 16,
  },
  intro: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 20,
    width: '100%',
  },
  introLine: {
    flex: 1,
    marginLeft: 10,
    minWidth: 0,
  },
  list: {
    gap: 12,
  },
});
