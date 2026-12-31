import { Platform } from 'react-native';
import { i18n } from '../../../i18n';
import {
  isTapToPayEducationNativeAvailable,
  isTapToPayEducationNativeModuleLinked,
  presentTapToPayEducationNative,
} from 'servicelink-tap-to-pay-education';
import { markTapToPayEducationSeen } from '../education/tapToPayEducationStorage';

export { isTapToPayEducationNativeModuleLinked } from 'servicelink-tap-to-pay-education';
export {
  clearTapToPayEducationSeen,
  hasSeenTapToPayEducation,
  markTapToPayEducationSeen,
} from '../education/tapToPayEducationStorage';

/**
 * Whether Apple ProximityReaderDiscovery education can be presented (iOS 18+ dev/production build).
 */
export function isTapToPayEducationAvailable() {
  if (Platform.OS !== 'ios') {
    return false;
  }
  if (!isTapToPayEducationNativeModuleLinked()) {
    return false;
  }
  return isTapToPayEducationNativeAvailable();
}

export function getTapToPayEducationUnavailableMessage() {
  if (Platform.OS !== 'ios') {
    return i18n.t('errors.tapToPayEducationIphone');
  }
  if (!isTapToPayEducationNativeModuleLinked()) {
    return i18n.t('errors.tapToPayEducationNeedsBuild');
  }
  return i18n.t('errors.tapToPayEducationNeedsIos');
}

/**
 * Presents Apple's system "How to Tap" merchant education sheet.
 * Independent of Stripe T&C — safe to call after terms were already accepted.
 *
 * @param {{ markSeen?: boolean }} [options]
 */
export async function presentTapToPayEducation({ markSeen = true } = {}) {
  await presentTapToPayEducationNative();
  if (markSeen) {
    await markTapToPayEducationSeen();
  }
}
