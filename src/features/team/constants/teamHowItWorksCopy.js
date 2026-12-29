import { i18n } from '../../../i18n';

export function getTeamHowItWorksCopy() {
  return {
    title: i18n.t('team.howTeamWorks'),
    linkLabel: i18n.t('common.howItWorks'),
    dismissLabel: i18n.t('common.gotIt'),
    intro: i18n.t('team.howIntro'),
    items: [
      {
        icon: 'mail-outline',
        title: i18n.t('team.inviteATeammate'),
        body: i18n.t('team.inviteATeammateBody'),
      },
      {
        icon: 'person-outline',
        title: i18n.t('team.assignAppointments'),
        body: i18n.t('team.assignAppointmentsBody'),
      },
      {
        icon: 'eye-outline',
        title: i18n.t('team.theySeeTheirJobs'),
        body: i18n.t('team.theySeeTheirJobsBody'),
      },
    ],
  };
}

export const TEAM_HOW_IT_WORKS_TITLE = i18n.t('team.howTeamWorks');
export const TEAM_HOW_IT_WORKS_LINK_LABEL = i18n.t('common.howItWorks');
export const TEAM_HOW_IT_WORKS_DISMISS_LABEL = i18n.t('common.gotIt');
export const TEAM_HOW_IT_WORKS_INTRO = i18n.t('team.howIntro');
export const TEAM_HOW_IT_WORKS_ITEMS = getTeamHowItWorksCopy().items;
