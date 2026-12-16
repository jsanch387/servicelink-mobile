import { useEffect, useState } from 'react';
import { Image } from 'react-native';
import {
  getCoverDisplayUrl,
  getGalleryLightboxUrl,
  getGalleryThumbUrl,
  getLogoDisplayUrl,
} from '../utils/coverDisplayUrl';

const DISPLAY_URL = {
  cover: getCoverDisplayUrl,
  logo: getLogoDisplayUrl,
  thumb: getGalleryThumbUrl,
  lightbox: getGalleryLightboxUrl,
};

/**
 * Shows the resized display URL, then the stored file if that render fails.
 *
 * @param {{
 *   source: string | null | undefined,
 *   variant: 'cover' | 'logo' | 'thumb' | 'lightbox',
 *   style?: object,
 *   resizeMode?: 'cover' | 'contain' | 'stretch' | 'center',
 *   onUnavailable?: () => void,
 * }} props
 */
export function BookingImage({ source, variant, style, resizeMode = 'cover', onUnavailable }) {
  const [useOriginal, setUseOriginal] = useState(false);
  const original = String(source ?? '').trim();
  const display = DISPLAY_URL[variant](original);
  const src = useOriginal ? original : display;

  useEffect(() => {
    setUseOriginal(false);
  }, [original, variant]);

  if (!src) return null;

  return (
    <Image
      resizeMode={resizeMode}
      source={{ uri: src }}
      style={style}
      onError={() => {
        if (!useOriginal && original && src !== original) {
          setUseOriginal(true);
          return;
        }
        onUnavailable?.();
      }}
    />
  );
}
