import { isTapToPayPlatformSupported } from '../constants/tapToPayFeatureFlags';
import { isTapToPayNativeRuntimeAvailable } from '../utils/isTapToPayNativeRuntimeAvailable';

/**
 * Mounts silent Tap to Pay prep for signed-in merchants (SDK init + background reader connect when opted in).
 * No-op in Expo Go (Terminal native module is not linked) and on Android (iPhone-only).
 */
export function TapToPayWarmupBootstrap() {
  if (!isTapToPayPlatformSupported() || !isTapToPayNativeRuntimeAvailable()) {
    return null;
  }

  const { TapToPayWarmupBootstrapNative } = require('./TapToPayWarmupBootstrapNative');
  return <TapToPayWarmupBootstrapNative />;
}
