import { i18n } from '../../../i18n';

/** App Store–safe copy. Plan changes happen on the website, not in the app. */
export function getTeamPlanAccessCopy() {
  return {
    title: i18n.t('team.addYourTeam'),
    subtitle: i18n.t('team.addYourTeamSubtitle'),
    cta: i18n.t('common.subscribeOnWeb'),
    benefits: [
      {
        lead: i18n.t('team.inviteByEmail'),
        rest: i18n.t('team.inviteByEmailRest'),
      },
      {
        lead: i18n.t('team.oneBoard'),
        rest: i18n.t('team.oneBoardRest'),
      },
      {
        lead: i18n.t('team.youStayOwner'),
        rest: i18n.t('team.youStayOwnerRest'),
      },
    ],
  };
}

export const TEAM_PLAN_ACCESS_TITLE = i18n.t('team.addYourTeam');
export const TEAM_PLAN_ACCESS_SUBTITLE = i18n.t('team.addYourTeamSubtitle');
export const TEAM_PLAN_ACCESS_CTA = i18n.t('common.subscribeOnWeb');
export const TEAM_PLAN_ACCESS_BENEFITS = getTeamPlanAccessCopy().benefits;
