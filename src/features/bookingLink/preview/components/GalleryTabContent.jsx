import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { AppText, SurfaceCard } from '../../../../components/ui';
import { useTheme } from '../../../../theme';
import { BookingImage } from '../../components/BookingImage';
import { GalleryLightbox } from './GalleryLightbox';

const GALLERY_COLUMNS = 3;
const GALLERY_GAP = 10;
const GALLERY_INITIAL_VISIBLE = 4;
const GALLERY_VISIBLE_BATCH = 4;
const GALLERY_LOAD_MORE_DISTANCE = 320;

/**
 * @param {{
 *   images: Array<{ id?: string, storage_path?: string, preview_url?: string }>,
 *   scrollHandlerRef?: { current: (() => void) | null },
 * }} props
 */
export function GalleryTabContent({ images, scrollHandlerRef }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const [visibleCount, setVisibleCount] = useState(GALLERY_INITIAL_VISIBLE);
  const [openIndex, setOpenIndex] = useState(null);
  const sentinelRef = useRef(null);

  const tilePx = useMemo(() => {
    const horizontalPad = 16 * 2;
    const contentWidth = Math.max(0, windowWidth - horizontalPad);
    const totalGaps = GALLERY_GAP * (GALLERY_COLUMNS - 1);
    return Math.max(88, Math.floor((contentWidth - totalGaps) / GALLERY_COLUMNS));
  }, [windowWidth]);

  const tileStyle = useMemo(() => ({ width: tilePx, height: tilePx }), [tilePx]);
  const visibleImages = images.slice(0, visibleCount);

  useEffect(() => {
    setVisibleCount(GALLERY_INITIAL_VISIBLE);
  }, [images]);

  const maybeLoadMore = useCallback(() => {
    if (visibleCount >= images.length) return;
    const node = sentinelRef.current;
    if (!node) return;
    node.measureInWindow((_x, y, width, height) => {
      if (width === 0 && height === 0) return;
      if (y < windowHeight + GALLERY_LOAD_MORE_DISTANCE) {
        setVisibleCount((count) => Math.min(images.length, count + GALLERY_VISIBLE_BATCH));
      }
    });
  }, [images.length, visibleCount, windowHeight]);

  useEffect(() => {
    if (!scrollHandlerRef) return undefined;
    scrollHandlerRef.current = maybeLoadMore;
    return () => {
      scrollHandlerRef.current = null;
    };
  }, [maybeLoadMore, scrollHandlerRef]);

  useEffect(() => {
    maybeLoadMore();
  }, [maybeLoadMore]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        wrap: {
          paddingBottom: 28,
          paddingHorizontal: 16,
          paddingTop: 16,
        },
        galleryGrid: {
          alignContent: 'flex-start',
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: GALLERY_GAP,
          justifyContent: 'flex-start',
        },
        galleryTile: {
          backgroundColor: colors.cardSurface,
          borderColor: colors.border,
          borderRadius: 14,
          borderWidth: 1,
          flexGrow: 0,
          flexShrink: 0,
          overflow: 'hidden',
        },
        galleryTileImage: {
          height: '100%',
          width: '100%',
        },
        sentinel: {
          height: 1,
          width: '100%',
        },
        card: {
          borderColor: colors.border,
          borderRadius: 18,
          borderWidth: 1,
          marginBottom: 12,
          paddingHorizontal: 16,
          paddingVertical: 16,
        },
        emptyStateText: {
          color: colors.textMuted,
          fontSize: 13,
          fontWeight: '500',
        },
      }),
    [colors],
  );

  return (
    <View style={styles.wrap}>
      {images.length ? (
        <View style={styles.galleryGrid}>
          {visibleImages.map((image, index) => (
            <View
              key={String(image.id ?? image.storage_path ?? index)}
              style={[styles.galleryTile, tileStyle]}
            >
              <Pressable
                accessibilityLabel={t('bookingLink.viewPhoto', {
                  current: index + 1,
                  total: images.length,
                  defaultValue: 'View photo {{current}} of {{total}}',
                })}
                accessibilityRole="button"
                style={StyleSheet.absoluteFill}
                onPress={() => setOpenIndex(index)}
              >
                <BookingImage
                  resizeMode="cover"
                  source={image.preview_url}
                  style={styles.galleryTileImage}
                  variant="thumb"
                />
              </Pressable>
            </View>
          ))}
          {visibleCount < images.length ? (
            <View ref={sentinelRef} style={styles.sentinel} onLayout={maybeLoadMore} />
          ) : null}
        </View>
      ) : (
        <SurfaceCard padding="none" style={styles.card}>
          <AppText style={styles.emptyStateText}>
            {t('bookingLink.noGalleryImages')}
          </AppText>
        </SurfaceCard>
      )}
      <GalleryLightbox images={images} openIndex={openIndex} onClose={() => setOpenIndex(null)} />
    </View>
  );
}
