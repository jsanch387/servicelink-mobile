import { useTranslation } from 'react-i18next';
import { FloatingActionButton } from '../../../components/ui';
import { getTeamMembersCopy } from '../constants/teamMembersCopy';

/**
 * Wrapper for team-member icon/copy; shared geometry lives in `FloatingActionButton`.
 */
export function AddTeamMemberFab({ onPress, bottom = 30 }) {
  useTranslation();
  const copy = getTeamMembersCopy();

  return (
    <FloatingActionButton
      accessibilityHint={copy.inviteFabHint}
      accessibilityLabel={copy.addButton}
      bottom={bottom}
      iconLibrary="material-community"
      iconName="account-group-outline"
      onPress={onPress}
    />
  );
}
