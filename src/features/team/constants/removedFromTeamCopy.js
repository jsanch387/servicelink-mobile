import { i18n } from '../../../i18n';

export function getRemovedFromTeamCopy() {
  return {
    title: i18n.t('team.noLongerHaveAccess'),
    body: i18n.t('team.removedFromShop'),
    logOut: i18n.t('more.logOut'),
    logOutHint: i18n.t('account.signOutHint'),
    signOutFailed: i18n.t('account.signOutFailed'),
    startBusiness: i18n.t('team.setUpOwnBusiness'),
    startBusinessHint: i18n.t('team.startBusinessHint', {
      defaultValue: 'Starts setting up your own ServiceLink business',
    }),
  };
}

export const REMOVED_FROM_TEAM_TITLE = i18n.t('team.noLongerHaveAccess');
export const REMOVED_FROM_TEAM_BODY = i18n.t('team.removedFromShop');
export const REMOVED_FROM_TEAM_LOG_OUT = i18n.t('more.logOut');
export const REMOVED_FROM_TEAM_START_BUSINESS = i18n.t('team.setUpOwnBusiness');
