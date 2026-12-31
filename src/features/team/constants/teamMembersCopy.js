import { i18n } from '../../../i18n';

export function getTeamMembersCopy() {
  return {
    title: i18n.t('team.teamMembers'),
    emptyTitle: i18n.t('team.addTeamMembers'),
    emptyBody: i18n.t('team.emptyBody'),
    addButton: i18n.t('team.addMember'),
    inviteA11y: i18n.t('team.inviteA11y'),
    loading: i18n.t('team.loading'),
    loadError: i18n.t('team.loadError'),
    inviteSheetTitle: i18n.t('team.addMember'),
    inviteSheetBody: i18n.t('team.inviteSheetBody'),
    sendButton: i18n.t('team.sendInvite'),
    invalidName: i18n.t('team.enterTheirName'),
    invalidEmail: i18n.t('team.enterValidEmail'),
    planRequired: i18n.t('team.planRequired'),
    duplicateEmail: i18n.t('team.duplicateEmail'),
    inviteSentToast: i18n.t('team.inviteSent'),
    pendingTitle: i18n.t('team.sendingInvite'),
    pendingMessages: [
      i18n.t('team.sendingInvite'),
      i18n.t('team.emailingTheLink'),
      i18n.t('team.almostDone'),
    ],
    successTitle: i18n.t('team.inviteSent'),
    successBody: i18n.t('team.inviteSentBody'),
    errorTitle: i18n.t('team.couldntSendInvite'),
    inviteCouldNotBeSent: i18n.t('team.inviteCouldNotBeSent', {
      defaultValue: 'Invite could not be sent',
    }),
    inviteFabHint: i18n.t('team.inviteFabHint', {
      defaultValue: 'Asks for a name and email so you can send an invite link',
    }),
    doneButton: i18n.t('common.done'),
    cancelButton: i18n.t('common.cancel'),
    tryAgainButton: i18n.t('common.tryAgain'),
    nameLabel: i18n.t('team.name', { defaultValue: 'Name' }),
    emailLabel: i18n.t('common.email'),
    detailsTitle: i18n.t('team.details', { defaultValue: 'Details' }),
    accessTitle: i18n.t('team.access', { defaultValue: 'Access' }),
    removeSheetTitle: i18n.t('common.remove'),
    removeSheetBody: i18n.t('team.removeSheetBody'),
    removeConfirmButton: i18n.t('common.remove'),
    removeButton: i18n.t('team.removeMember'),
    removeToast: i18n.t('team.removed'),
    removeTitle: (name) => i18n.t('team.removeTitle', { name, defaultValue: `Remove ${name}?` }),
    removeA11y: (email) =>
      email
        ? i18n.t('team.removeA11y', { email, defaultValue: `Removes ${email}` })
        : i18n.t('team.removeThisMemberA11y', {
            defaultValue: 'Removes this team member',
          }),
    roleA11y: (label) =>
      i18n.t('team.roleA11y', {
        label,
        defaultValue: `Role. Currently ${label}. Tap to change.`,
      }),
    statusLabel: {
      invited: i18n.t('team.invited'),
      active: i18n.t('team.active'),
    },
    roleLabel: i18n.t('team.teamMember'),
    notFound: i18n.t('team.notFound'),
    detailHint: i18n.t('team.detailHint'),
    editName: i18n.t('team.editName'),
    saveName: i18n.t('team.saveName'),
    nameSavedToast: i18n.t('team.nameSaved'),
    roleSavedToast: i18n.t('team.roleUpdated'),
    roleSheetTitle: i18n.t('team.role'),
    roleSaveButton: i18n.t('common.save'),
  };
}

export const TEAM_MEMBERS_TITLE = i18n.t('team.teamMembers');
export const TEAM_MEMBERS_EMPTY_TITLE = i18n.t('team.addTeamMembers');
export const TEAM_MEMBERS_EMPTY_BODY = i18n.t('team.emptyBody');
export const TEAM_MEMBERS_ADD_BUTTON = i18n.t('team.addMember');
export const TEAM_MEMBERS_INVITE_A11Y = i18n.t('team.inviteA11y');
export const TEAM_MEMBERS_LOADING = i18n.t('team.loading');
export const TEAM_MEMBERS_LOAD_ERROR = i18n.t('team.loadError');

export const TEAM_INVITE_SHEET_TITLE = i18n.t('team.addMember');
export const TEAM_INVITE_SHEET_BODY = i18n.t('team.inviteSheetBody');
export const TEAM_INVITE_NAME_PLACEHOLDER = 'Sam';
export const TEAM_INVITE_EMAIL_PLACEHOLDER = 'name@email.com';
export const TEAM_INVITE_SEND_BUTTON = i18n.t('team.sendInvite');
export const TEAM_INVITE_INVALID_NAME = i18n.t('team.enterTheirName');
export const TEAM_INVITE_INVALID_EMAIL = i18n.t('team.enterValidEmail');
export const TEAM_PLAN_REQUIRED = i18n.t('team.planRequired');
export const TEAM_INVITE_DUPLICATE_EMAIL = i18n.t('team.duplicateEmail');
export const TEAM_INVITE_SENT_TOAST = i18n.t('team.inviteSent');
export const TEAM_INVITE_PENDING_TITLE = i18n.t('team.sendingInvite');
export const TEAM_INVITE_PENDING_MESSAGES = getTeamMembersCopy().pendingMessages;
export const TEAM_INVITE_SUCCESS_TITLE = i18n.t('team.inviteSent');
export const TEAM_INVITE_SUCCESS_BODY = i18n.t('team.inviteSentBody');
export const TEAM_INVITE_ERROR_TITLE = i18n.t('team.couldntSendInvite');
export const TEAM_INVITE_DONE_BUTTON = i18n.t('common.done');

export const TEAM_REMOVE_SHEET_TITLE = i18n.t('common.remove');
export const TEAM_REMOVE_SHEET_BODY = i18n.t('team.removeSheetBody');
export const TEAM_REMOVE_CONFIRM_BUTTON = i18n.t('common.remove');
export const TEAM_REMOVE_BUTTON = i18n.t('team.removeMember');
export const TEAM_REMOVE_TOAST = i18n.t('team.removed');

export const TEAM_MEMBER_STATUS_LABEL = getTeamMembersCopy().statusLabel;

export const TEAM_MEMBER_ROLE_LABEL = i18n.t('team.teamMember');
export const TEAM_MEMBER_NOT_FOUND = i18n.t('team.notFound');
export const TEAM_MEMBER_DETAIL_HINT = i18n.t('team.detailHint');
export const TEAM_MEMBER_EDIT_NAME = i18n.t('team.editName');
export const TEAM_MEMBER_SAVE_NAME = i18n.t('team.saveName');
export const TEAM_MEMBER_NAME_SAVED_TOAST = i18n.t('team.nameSaved');
export const TEAM_MEMBER_ROLE_SAVED_TOAST = i18n.t('team.roleUpdated');
export const TEAM_ROLE_SHEET_TITLE = i18n.t('team.role');
export const TEAM_ROLE_SAVE_BUTTON = i18n.t('common.save');
