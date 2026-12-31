import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { SkeletonBox, SurfaceCard } from '../../../components/ui';
import { getAssistantCopy } from '../constants/assistantCopy';

function RowBone() {
  return (
    <View style={styles.row}>
      <View style={styles.copy}>
        <SkeletonBox borderRadius={6} height={16} pulse width={140} />
        <SkeletonBox borderRadius={6} height={13} pulse style={styles.detail} width={180} />
      </View>
      <SkeletonBox borderRadius={11} height={22} pulse width={22} />
    </View>
  );
}

/** Placeholder for the draft and the recipient list. */
export function AssistantPrepareSkeleton() {
  useTranslation();
  const copy = getAssistantCopy();
  return (
    <View accessibilityLabel={copy.loadingMessage} accessibilityRole="progressbar">
      <SkeletonBox borderRadius={6} height={15} pulse width={72} />
      <SurfaceCard style={styles.message}>
        <SkeletonBox borderRadius={6} height={16} pulse width="100%" />
        <SkeletonBox borderRadius={6} height={16} pulse style={styles.line} width="86%" />
      </SurfaceCard>
      <SkeletonBox borderRadius={6} height={15} pulse style={styles.peopleLabel} width={88} />
      <SurfaceCard padding="none">
        <RowBone />
        <RowBone />
        <RowBone />
      </SurfaceCard>
    </View>
  );
}

const styles = StyleSheet.create({
  message: {
    borderRadius: 16,
    marginTop: 8,
  },
  line: {
    marginTop: 8,
  },
  peopleLabel: {
    marginBottom: 8,
    marginTop: 24,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    minHeight: 52,
    paddingHorizontal: 16,
    paddingVertical: 12,
    width: '100%',
  },
  copy: {
    flex: 1,
    minWidth: 0,
    paddingRight: 12,
  },
  detail: {
    marginTop: 6,
  },
});
