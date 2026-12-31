import { i18n } from '../../../i18n';

/** Progressive Next Up coach tips for customer SMS lifecycle (once per tip). */

export const NEXT_UP_COACH_TIP_ON_MY_WAY = 'on_my_way';
export const NEXT_UP_COACH_TIP_SLIDE_TO_START = 'slide_to_start';
export const NEXT_UP_COACH_TIP_DONE = 'done';
export const NEXT_UP_COACH_TIP_MARK_COMPLETE = 'mark_complete';

/**
 * @typedef {{
 *   id: string;
 *   title: string;
 *   winLabel: string;
 *   icon: import('@expo/vector-icons/Ionicons').IconProps['name'];
 *   iconColor: string;
 *   iconBackground: string;
 * }} NextUpCoachTip
 */

/** @type {Record<string, NextUpCoachTip>} */
export const NEXT_UP_COACH_TIPS = {
  [NEXT_UP_COACH_TIP_ON_MY_WAY]: {
    id: NEXT_UP_COACH_TIP_ON_MY_WAY,
    get title() {
      return i18n.t('home.coachOnMyWay');
    },
    get winLabel() {
      return i18n.t('home.coachNice');
    },
    icon: 'navigate-outline',
    iconColor: '#0a84ff',
    iconBackground: 'rgba(10, 132, 255, 0.16)',
  },
  [NEXT_UP_COACH_TIP_SLIDE_TO_START]: {
    id: NEXT_UP_COACH_TIP_SLIDE_TO_START,
    get title() {
      return i18n.t('home.coachSlideToStart');
    },
    get winLabel() {
      return i18n.t('home.coachNice');
    },
    icon: 'play-outline',
    iconColor: '#10b981',
    iconBackground: 'rgba(16, 185, 129, 0.16)',
  },
  [NEXT_UP_COACH_TIP_DONE]: {
    id: NEXT_UP_COACH_TIP_DONE,
    get title() {
      return i18n.t('home.coachDone');
    },
    get winLabel() {
      return i18n.t('home.coachNice');
    },
    icon: 'flag-outline',
    iconColor: '#f59e0b',
    iconBackground: 'rgba(245, 158, 11, 0.16)',
  },
  [NEXT_UP_COACH_TIP_MARK_COMPLETE]: {
    id: NEXT_UP_COACH_TIP_MARK_COMPLETE,
    get title() {
      return i18n.t('home.coachMarkComplete');
    },
    get winLabel() {
      return i18n.t('home.coachYouGotIt');
    },
    icon: 'receipt-outline',
    iconColor: '#0891b2',
    iconBackground: 'rgba(8, 145, 178, 0.16)',
  },
};

/**
 * Which coach tip matches the current Next Up CTA state.
 *
 * @param {'upcoming' | 'en_route' | 'working' | 'complete'} actionMode
 * @param {'handoff' | 'ready' | null | undefined} workingPhase
 * @param {{ skipOnTheWay?: boolean }} [options]
 * @returns {string | null}
 */
export function resolveNextUpCoachTipId(actionMode, workingPhase, options = {}) {
  if (actionMode === 'upcoming') {
    return options.skipOnTheWay ? NEXT_UP_COACH_TIP_SLIDE_TO_START : NEXT_UP_COACH_TIP_ON_MY_WAY;
  }
  if (actionMode === 'en_route') {
    return NEXT_UP_COACH_TIP_SLIDE_TO_START;
  }
  if (actionMode === 'working' && workingPhase === 'handoff') {
    return NEXT_UP_COACH_TIP_DONE;
  }
  if (actionMode === 'working' && workingPhase === 'ready') {
    return NEXT_UP_COACH_TIP_MARK_COMPLETE;
  }
  return null;
}
