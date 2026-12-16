import * as ImagePicker from 'expo-image-picker';
import { ActionSheetIOS, Alert, Platform } from 'react-native';
import {
  FILE_TOO_LARGE_ERROR,
  MAX_UPLOAD_BYTES,
  UNSUPPORTED_IMAGE_ERROR,
  detectStoredImageMime,
} from './prepareBookingImagePlan';

const IOS_OPTIONS = ['Cancel', 'Choose a photo', 'Take a new photo'];

/**
 * @param {ImagePicker.ImagePickerAsset | undefined} asset
 */
function acceptPickedAsset(asset) {
  if (!asset?.uri) return null;
  const mimeType = detectStoredImageMime(asset.mimeType, asset.fileName || asset.uri);
  if (!mimeType) {
    Alert.alert('Photo', UNSUPPORTED_IMAGE_ERROR);
    return null;
  }
  if (typeof asset.fileSize === 'number' && asset.fileSize > MAX_UPLOAD_BYTES) {
    Alert.alert('Photo', FILE_TOO_LARGE_ERROR);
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
        'Photo access',
        canAskAgain
          ? 'We need access to your photos for this.'
          : 'Photo access is off. You can turn it on in Settings for this app.',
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
      'Camera access',
      canAskAgain
        ? 'We need the camera for this.'
        : 'Camera access is off. You can enable it in Settings for this app.',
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
          options: IOS_OPTIONS,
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
        text: 'Choose a photo',
        onPress: () => void pickFromLibrary().then(resolve),
      },
      {
        text: 'Take a new photo',
        onPress: () => void pickFromCamera().then(resolve),
      },
      {
        style: 'cancel',
        text: 'Not now',
        onPress: () => resolve(null),
      },
    ]);
  });
}

export function pickCoverPhotoUri() {
  return pickProfileImage({
    message:
      'Pick something welcoming. Your cover is the first impression when someone opens your link.',
    title: 'Cover photo',
  });
}

export function pickLogoPhotoUri() {
  return pickProfileImage({
    message: 'A clear mark works best next to your name.',
    title: 'Business logo',
  });
}

export function pickGalleryPhotoUri() {
  return pickProfileImage({
    message: 'Add a strong photo of your work. It will show in your gallery.',
    title: 'Gallery photo',
  });
}
