import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, Modal, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '../../../../components/ui';
import { useTheme } from '../../../../theme';
import { BookingImage } from '../../components/BookingImage';

/**
 * Full-screen gallery viewer. Only the open photo and its neighbors request the larger image.
 *
 * @param {{
 *   images: Array<{ id?: string, storage_path?: string, preview_url?: string }>,
 *   openIndex: number | null,
 *   onClose: () => void,
 * }} props
 */
export function GalleryLightbox({ images, openIndex, onClose }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [sessionIndex, setSessionIndex] = useState(openIndex);
  const [activeIndex, setActiveIndex] = useState(openIndex ?? 0);
  if (openIndex !== sessionIndex) {
    setSessionIndex(openIndex);
    setActiveIndex(openIndex ?? 0);
  }
  const isOpen = openIndex != null && images.length > 0;

  return (
    <Modal animationType="fade" visible={isOpen} onRequestClose={onClose}>
      <View style={[styles.root, { backgroundColor: colors.shell }]}>
        {isOpen ? (
          <FlatList
            key={openIndex}
            horizontal
            pagingEnabled
            data={images}
            getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
            initialScrollIndex={openIndex ?? 0}
            keyExtractor={(item, index) => String(item.id ?? item.storage_path ?? index)}
            renderItem={({ item, index }) => {
              const near = Math.abs(index - activeIndex) <= 1;
              return (
                <View style={[styles.page, { width, height }]}>
                  {near ? (
                    <BookingImage
                      resizeMode="contain"
                      source={item.preview_url}
                      style={styles.photo}
                      variant="lightbox"
                    />
                  ) : null}
                </View>
              );
            }}
            showsHorizontalScrollIndicator={false}
            scrollEventThrottle={32}
            onScroll={(event) => {
              const next = Math.round(event.nativeEvent.contentOffset.x / Math.max(width, 1));
              setActiveIndex((current) => (current === next ? current : next));
            }}
            onMomentumScrollEnd={(event) => {
              const next = Math.round(event.nativeEvent.contentOffset.x / Math.max(width, 1));
              setActiveIndex(next);
            }}
          />
        ) : null}
        <Pressable
          accessibilityLabel={t('bookingLink.closePhoto', 'Close photo')}
          accessibilityRole="button"
          hitSlop={8}
          style={[styles.close, { top: insets.top + 8 }]}
          onPress={onClose}
        >
          <Ionicons color={colors.text} name="close" size={22} />
        </Pressable>
        {images.length > 1 ? (
          <AppText style={[styles.count, { color: colors.textMuted, bottom: insets.bottom + 16 }]}>
            {t('bookingLink.photoOf', {
              current: activeIndex + 1,
              total: images.length,
              defaultValue: '{{current}} of {{total}}',
            })}
          </AppText>
        ) : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  page: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  photo: {
    height: '100%',
    width: '100%',
  },
  close: {
    alignItems: 'center',
    height: 36,
    justifyContent: 'center',
    position: 'absolute',
    right: 16,
    width: 36,
  },
  count: {
    fontSize: 13,
    fontWeight: '600',
    position: 'absolute',
    textAlign: 'center',
    width: '100%',
  },
});
