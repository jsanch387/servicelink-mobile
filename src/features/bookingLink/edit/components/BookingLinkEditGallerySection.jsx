import Ionicons from '@expo/vector-icons/Ionicons';
import { useTranslation } from 'react-i18next';
import { Image, Linking, Pressable, View } from 'react-native';
import { AppText, DashedBorderFrame } from '../../../../components/ui';
import { BookingImage } from '../../components/BookingImage';
import { getWebAccountAdminUrl } from '../../../../lib/webAppOrigin';
import { portfolioImageKey } from '../../utils/portfolio';
import { bookingLinkGalleryAccessCopy } from '../constants/galleryAccessCopy';

export function BookingLinkEditGallerySection({
  styles,
  colors,
  canAddGalleryImage,
  galleryImageCount,
  galleryMaxImages,
  hasProAccess,
  onGalleryAddPress,
  visiblePortfolioImages,
  localGalleryUris,
  onRemovePortfolioImage,
  onRemoveLocalGalleryItem,
  galleryTileStyle,
  showFreeGalleryLimitHint,
}) {
  const { t } = useTranslation();
  const addDisabled = !canAddGalleryImage;
  const hasGalleryImages = visiblePortfolioImages.length + localGalleryUris.length > 0;
  const limitCopy = bookingLinkGalleryAccessCopy();

  const addPhotoSubtitle = addDisabled
    ? hasProAccess
      ? t('bookingLink.galleryProFull', {
          limit: galleryMaxImages,
          defaultValue: 'You already have {{limit}} photos. Remove one to add another.',
        })
      : limitCopy.addFullSubtitle
    : t('bookingLink.galleryUsedCount', {
        used: galleryImageCount,
        limit: galleryMaxImages,
        defaultValue: '{{used}} of {{limit}} used — select photos to add to your gallery.',
      });

  return (
    <View style={styles.gallerySection}>
      <AppText style={styles.sectionTitle}>{t('bookingLink.gallery')}</AppText>
      <AppText style={styles.sectionBody}>
        {t('bookingLink.galleryAddUpTo', {
          limit: galleryMaxImages,
          defaultValue: 'Add up to {{limit}} images so customers can see your work.',
        })}
      </AppText>

      {showFreeGalleryLimitHint ? (
        <View
          style={[
            styles.freeTierGalleryHint,
            {
              backgroundColor: colors.shellElevated,
              borderColor: colors.border,
            },
          ]}
        >
          <Ionicons color={colors.textMuted} name="information-circle-outline" size={18} />
          <View style={styles.freeTierGalleryHintTextCol}>
            <AppText style={[styles.freeTierGalleryHintText, { color: colors.textMuted }]}>
              {limitCopy.inlineHint}{' '}
              <Pressable
                accessibilityRole="link"
                hitSlop={6}
                onPress={() => {
                  void Linking.openURL(getWebAccountAdminUrl());
                }}
              >
                <AppText style={styles.freeTierGalleryHintLink}>
                  {limitCopy.inlineHintAction}
                </AppText>
              </Pressable>
            </AppText>
          </View>
        </View>
      ) : null}

      <DashedBorderFrame
        borderRadius={20}
        dashGap={[8, 6]}
        strokeColor={colors.border}
        strokeWidth={2}
        style={[styles.galleryAddPhotoOuter, addDisabled && { opacity: 0.5 }]}
      >
        <Pressable
          accessibilityHint={
            addDisabled
              ? t('bookingLink.removeToAddMore', {
                  limit: galleryMaxImages,
                  defaultValue: 'Remove photos to add more (maximum {{limit}}).',
                })
              : t('bookingLink.choosePhotoOrTake', 'Choose an existing photo or take a new one')
          }
          accessibilityLabel={t('bookingLink.addGalleryPhoto', 'Add gallery photo')}
          accessibilityRole="button"
          accessibilityState={{ disabled: addDisabled }}
          disabled={addDisabled}
          onPress={onGalleryAddPress}
          style={({ pressed }) => [
            styles.galleryAddPhotoPressable,
            !addDisabled && pressed ? styles.galleryAddPhotoAreaPressed : null,
          ]}
        >
          <View style={styles.galleryAddStack}>
            <Ionicons name="camera-outline" size={32} color={colors.textMuted} />
            <AppText style={styles.addPhotoTitle}>
              {addDisabled
                ? t('bookingLink.galleryFull', 'Gallery full')
                : t('bookingLink.addPhoto', 'Add photo')}
            </AppText>
            <AppText style={styles.addPhotoSubtitle}>{addPhotoSubtitle}</AppText>
          </View>
        </Pressable>
      </DashedBorderFrame>

      {hasGalleryImages ? (
        <>
          <AppText style={styles.galleryImagesHeading}>
            {t('bookingLink.yourGallery')}
          </AppText>
          <View style={styles.portfolioGrid}>
            {visiblePortfolioImages.map((image) => (
              <View
                key={portfolioImageKey(image)}
                style={[styles.portfolioTileWrap, galleryTileStyle]}
              >
                <BookingImage
                  resizeMode="cover"
                  source={image.preview_url}
                  style={styles.portfolioTileImage}
                  variant="thumb"
                />
                <Pressable
                  accessibilityHint={t(
                    'bookingLink.removePhotoHint',
                    'Removes this image from your gallery',
                  )}
                  accessibilityLabel={t('bookingLink.removePhoto', 'Remove photo')}
                  hitSlop={10}
                  style={styles.portfolioRemove}
                  onPress={() => onRemovePortfolioImage(image)}
                >
                  <Ionicons name="close" size={15} color="#ffffff" />
                </Pressable>
              </View>
            ))}
            {localGalleryUris.map((item) => (
              <View key={item.id} style={[styles.portfolioTileWrap, galleryTileStyle]}>
                <Image source={{ uri: item.uri }} style={styles.portfolioTileImage} />
                <Pressable
                  accessibilityHint={t(
                    'bookingLink.removePhotoHint',
                    'Removes this image from your gallery',
                  )}
                  accessibilityLabel={t('bookingLink.removePhoto', 'Remove photo')}
                  hitSlop={10}
                  style={styles.portfolioRemove}
                  onPress={() => onRemoveLocalGalleryItem(item.id)}
                >
                  <Ionicons name="close" size={15} color="#ffffff" />
                </Pressable>
              </View>
            ))}
          </View>
        </>
      ) : null}
    </View>
  );
}
