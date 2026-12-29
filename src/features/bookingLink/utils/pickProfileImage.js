import * as ImagePicker from 'expo-image-picker';
import { ActionSheetIOS, Alert, Platform } from 'react-native';
import { i18n } from '../../../i18n';
import {
  MAX_UPLOAD_BYTES,
  detectStoredImageMime,
  getFileTooLargeError,
  getUnsupportedImageError,
} from './prepareBookingImagePlan';

function getIosPickerOptions() {
  return [
    i18n.t('common.cancel'),
    i18n.t('bookingLink.chooseAPhoto', 'Choose a photo'),
    i18n.t('bookingLink.takeANewPhoto', 'Take a new photo'),
  ];
}

/**
 * @param {ImagePicker.ImagePickerAsset | undefined} asset
 */
function acceptPickedAsset(asset) {
  if (!asset?.uri) return null;
  const mimeType = detectStoredImageMime(asset.mimeType, asset.fileName || asset.uri);
  if (!mimeType) {
    Alert.alert(i18n.t('bookingLink.photo', 'Photo'), getUnsupportedImageError());
    return null;
  }
  if (typeof asset.fileSize === 'number' && asset.fileSize > MAX_UPLOAD_BYTES) {
    Alert.alert(i18n.t('bookingLink.photo', 'Photo'), getFileTooLargeError());
    return null;
  }
  return {
    uri: asset.uri,
    mimeType,
    fileSize: asset.fileSize,
    width: asset.width,
    height: asset.height,
  };
}

async function pickFromLibrary() {
  // Android uses the system photo picker, which does not need READ_MEDIA_IMAGES.
  if (Platform.OS === 'ios') {
    const { status, canAskAgain } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        i18n.t('bookingLink.photoAccess', 'Photo access'),
        canAskAgain
          ? i18n.t('bookingLink.photoAccessAsk', 'We need access to your photos for this.')
          : i18n.t(
              'bookingLink.photoAccessOff',
              'Photo access is off. You can turn it on in Settings for this app.',
            ),
      );
      return null;
    }
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: false,
    quality: 1,
    preferredAssetRepresentationMode:
      ImagePicker.UIImagePickerPreferredAssetRepresentationMode.Compatible,
  });
  if (result.canceled) return null;
  return acceptPickedAsset(result.assets[0]);
}

async function pickFromCamera() {
  const { status, canAskAgain } = await ImagePicker.requestCameraPermissionsAsync();
  if (status !== 'granted') {
    Alert.alert(
      i18n.t('bookingLink.cameraAccess', 'Camera access'),
      canAskAgain
        ? i18n.t('bookingLink.cameraAccessAsk', 'We need the camera for this.')
        : i18n.t(
            'bookingLink.cameraAccessOff',
            'Camera access is off. You can enable it in Settings for this app.',
          ),
    );
    return null;
  }
  const result = await ImagePicker.launchCameraAsync({
    allowsEditing: false,
    quality: 1,
  });
  if (result.canceled) return null;
  return acceptPickedAsset(result.assets[0]);
}

/**
 * @param {{ title: string, message: string }} config
 * @returns {Promise<{ uri: string, mimeType: string, fileSize?: number, width?: number, height?: number } | null>}
 */
export function pickProfileImage(config) {
  const { message, title } = config;

  if (Platform.OS === 'ios') {
    return new Promise((resolve) => {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          cancelButtonIndex: 0,
          options: getIosPickerOptions(),
          title,
          message,
          userInterfaceStyle: 'automatic',
        },
        async (buttonIndex) => {
          if (buttonIndex === 1) {
            resolve(await pickFromLibrary());
            return;
          }
          if (buttonIndex === 2) {
            resolve(await pickFromCamera());
            return;
          }
          resolve(null);
        },
      );
    });
  }

  return new Promise((resolve) => {
    Alert.alert(title, message, [
      {
        text: i18n.t('bookingLink.chooseAPhoto', 'Choose a photo'),
        onPress: () => void pickFromLibrary().then(resolve),
      },
      {
        text: i18n.t('bookingLink.takeANewPhoto', 'Take a new photo'),
        onPress: () => void pickFromCamera().then(resolve),
      },
      {
        style: 'cancel',
        text: i18n.t('common.notNow'),
        onPress: () => resolve(null),
      },
    ]);
  });
}

export function pickCoverPhotoUri() {
  return pickProfileImage({
    message: i18n.t(
      'bookingLink.coverPhotoPickerMessage',
      'Pick something welcoming. Your cover is the first impression when someone opens your link.',
    ),
    title: i18n.t('bookingLink.coverPhoto'),
  });
}

export function pickLogoPhotoUri() {
  return pickProfileImage({
    message: i18n.t(
      'bookingLink.logoPickerMessage',
      'A clear mark works best next to your name.',
    ),
    title: i18n.t('bookingLink.businessLogoPicker', 'Business logo'),
  });
}

export function pickGalleryPhotoUri() {
  return pickProfileImage({
    message: i18n.t(
      'bookingLink.galleryPhotoPickerMessage',
      'Add a strong photo of your work. It will show in your gallery.',
    ),
    title: i18n.t('bookingLink.galleryPhoto', 'Gallery photo'),
  });
}
