import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Keyboard,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';
import { AppText } from './AppText';
import { BottomSheetOverlayProvider } from './bottomSheetOverlay';
import { SheetCloseButton } from './SheetCloseButton';
import { ToastModalHost } from './ToastModalHost';
import {
  scheduleSheetOpen,
  useModalFadeBackdropSlideSheet,
} from './useModalFadeBackdropSlideSheet';

const GLASS_TOP_RADIUS = 24;
const GLASS_BLUR_INTENSITY = Platform.select({ ios: 95, android: 100, default: 95 });
/**
 * Dark wash under the blur. iOS gets real UIBlurEffect so a light wash is enough;
 * Android BlurView falls back to translucent (no frost), so keep the sheet denser.
 */
const GLASS_SHEET_FILL = Platform.select({
  ios: 'rgba(0, 0, 0, 0.48)',
  android: 'rgba(8, 8, 10, 0.97)',
  default: 'rgba(0, 0, 0, 0.48)',
});
const GLASS_CLIP_FILL = Platform.select({
  ios: 'rgba(0, 0, 0, 0.18)',
  android: 'rgba(12, 12, 14, 0.88)',
  default: 'rgba(0, 0, 0, 0.18)',
});
const GLASS_BACKDROP = Platform.select({
  ios: 'rgba(0,0,0,0.38)',
  android: 'rgba(0,0,0,0.58)',
  default: 'rgba(0,0,0,0.38)',
});

/** How far the keyboard overlaps the window. `screenY` stays correct for floating keyboards. */
function keyboardOverlap(screenY, height) {
  if (typeof screenY === 'number') {
    return Math.max(0, Dimensions.get('window').height - screenY);
  }
  return Math.max(0, height ?? 0);
}

function currentKeyboardOverlap() {
  const metrics = typeof Keyboard.metrics === 'function' ? Keyboard.metrics() : null;
  if (!metrics) return 0;
  return keyboardOverlap(metrics.screenY, metrics.height);
}

/**
 * Space to keep a sheet above the keyboard.
 * Seeds from `Keyboard.metrics()` because autoFocus can open the keyboard
 * before the show listener is attached.
 */
function useSheetKeyboardInset(visible) {
  const [inset, setInset] = useState(0);

  useEffect(() => {
    if (!visible) {
      setInset((current) => (current === 0 ? current : 0));
      return undefined;
    }

    const apply = (height) => {
      const next = Math.max(0, height);
      setInset((current) => (current === next ? current : next));
    };
    const sync = () => apply(currentKeyboardOverlap());
    sync();

    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const subShow = Keyboard.addListener(showEvent, (event) => {
      apply(keyboardOverlap(event?.endCoordinates?.screenY, event?.endCoordinates?.height));
    });
    const subHide = Keyboard.addListener(hideEvent, () => apply(0));
    const timers = [50, 250].map((ms) => setTimeout(sync, ms));

    return () => {
      subShow.remove();
      subHide.remove();
      timers.forEach(clearTimeout);
    };
  }, [visible]);

  return inset;
}

/**
 * Cross-platform sheet.
 *
 * - **iOS** (tall sheets): native `pageSheet` (Apple system sheet + grabber).
 * - **iOS** (`fitContent` short sheets) + **Android**: overlay sheet from the bottom
 *   with rounded top corners (Android’s common bottom-sheet pattern).
 *
 * **Glass appearance:** opt in per sheet with `appearance="glass"` when
 * `BOTTOM_SHEET_GLASS_ENABLED` is on. Needs `expo-blur` in the native binary.
 *
 * @param {object} props
 * @param {boolean} props.visible
 * @param {() => void} props.onRequestClose
 * @param {string} [props.title]
 * @param {string | null} [props.subtitle]
 * @param {import('react').ReactNode} [props.children]
 * @param {import('react').ReactNode} [props.footer]
 * @param {boolean} [props.allowBackdropClose]
 * @param {number} [props.sheetHeightPercent]
 * @param {boolean} [props.fitContent]
 * @param {boolean} [props.stickyFooter]
 * @param {boolean} [props.liftFooterWithKeyboard] — when false, sticky footer stays put while typing; scroll content still pads so focused fields stay visible
 * @param {import('react').ReactNode} [props.headerRight] — trailing control in the title row, such as a delete icon
 * @param {boolean} [props.showCloseButton] — default true for native page sheets / tall overlay sheets
 * @param {boolean} [props.centerContent] — vertically center children in the scroll area
 * @param {boolean} [props.showHeaderDivider] — title underline rule; default true
 * @param {'default' | 'glass'} [props.appearance]
 *   - `default` — solid elevated sheet
 *   - `glass` — frosted BlurView (opt in at the call site)
 * @param {boolean} [props.pageSheet] iOS tall sheets use a native page sheet unless this is false.
 * @param {() => void} [props.onDismiss] Fires after the modal has fully left the screen.
 */
export function BottomSheetModal({
  visible,
  onRequestClose,
  onDismiss,
  title,
  subtitle = null,
  children,
  footer = null,
  allowBackdropClose = true,
  sheetHeightPercent = 92,
  fitContent = false,
  stickyFooter = false,
  liftFooterWithKeyboard = true,
  headerRight = null,
  showCloseButton,
  centerContent = false,
  showHeaderDivider = true,
  appearance = 'default',
  pageSheet = true,
}) {
  // Glass sheets need the transparent overlay path so BlurView can frost the screen behind.
  const useNativePageSheet =
    pageSheet !== false && Platform.OS === 'ios' && !fitContent && appearance !== 'glass';
  const showClose =
    showCloseButton ?? (useNativePageSheet || (!fitContent && sheetHeightPercent >= 70));

  if (useNativePageSheet) {
    return (
      <NativePageSheetModal
        allowBackdropClose={allowBackdropClose}
        centerContent={centerContent}
        footer={footer}
        headerRight={headerRight}
        liftFooterWithKeyboard={liftFooterWithKeyboard}
        showCloseButton={showClose}
        showHeaderDivider={showHeaderDivider}
        stickyFooter={stickyFooter}
        subtitle={subtitle}
        title={title}
        visible={visible}
        onDismiss={onDismiss}
        onRequestClose={onRequestClose}
      >
        {children}
      </NativePageSheetModal>
    );
  }

  return (
    <OverlayBottomSheetModal
      allowBackdropClose={allowBackdropClose}
      appearance={appearance}
      centerContent={centerContent}
      fitContent={fitContent}
      footer={footer}
      headerRight={headerRight}
      liftFooterWithKeyboard={liftFooterWithKeyboard}
      sheetHeightPercent={sheetHeightPercent}
      showCloseButton={showClose}
      showHeaderDivider={showHeaderDivider}
      stickyFooter={stickyFooter}
      subtitle={subtitle}
      title={title}
      visible={visible}
      onDismiss={onDismiss}
      onRequestClose={onRequestClose}
    >
      {children}
    </OverlayBottomSheetModal>
  );
}

/**
 * iOS UIKit page sheet.
 */
function NativePageSheetModal({
  visible,
  onRequestClose,
  onDismiss,
  title,
  subtitle,
  children,
  footer,
  stickyFooter,
  headerRight = null,
  liftFooterWithKeyboard = true,
  showCloseButton,
  showHeaderDivider = true,
  centerContent,
  allowBackdropClose,
}) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const iosKeyboardScrollPadding = useSheetKeyboardInset(visible);
  const useStickyFooter = Boolean(stickyFooter && footer);
  const footerKeyboardPadding = liftFooterWithKeyboard ? iosKeyboardScrollPadding : 0;
  const scrollKeyboardPadding = iosKeyboardScrollPadding;

  const styles = useMemo(
    () => createSharedSheetStyles(colors, insets, { nativePageSheet: true }),
    [colors, insets],
  );

  const scrollContentStyle = useMemo(
    () => [
      styles.sheetContent,
      useStickyFooter
        ? { paddingBottom: 12 + scrollKeyboardPadding }
        : { paddingBottom: Math.max(insets.bottom, 16) + 12 + scrollKeyboardPadding },
      centerContent ? styles.centerContent : null,
    ],
    [styles, useStickyFooter, scrollKeyboardPadding, insets.bottom, centerContent],
  );

  return (
    <Modal
      animationType="slide"
      presentationStyle="pageSheet"
      visible={visible}
      onDismiss={onDismiss}
      onRequestClose={() => {
        if (allowBackdropClose) onRequestClose?.();
      }}
    >
      <View style={styles.nativeRoot}>
        <SheetHeader
          headerRight={headerRight}
          showCloseButton={showCloseButton}
          showHeaderDivider={showHeaderDivider}
          styles={styles}
          subtitle={subtitle}
          title={title}
          onRequestClose={onRequestClose}
        />
        {useStickyFooter ? (
          <>
            <ScrollView
              automaticallyAdjustKeyboardInsets
              contentContainerStyle={scrollContentStyle}
              keyboardDismissMode="interactive"
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              style={styles.sheetScroll}
            >
              {children}
            </ScrollView>
            <View
              style={[
                styles.stickyFooter,
                {
                  marginBottom: footerKeyboardPadding,
                  paddingBottom: Math.max(insets.bottom, 16),
                },
              ]}
            >
              {footer}
            </View>
          </>
        ) : (
          <ScrollView
            automaticallyAdjustKeyboardInsets
            contentContainerStyle={scrollContentStyle}
            keyboardDismissMode="interactive"
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            style={styles.sheetScroll}
          >
            {children}
            {footer}
          </ScrollView>
        )}
        <ToastModalHost />
      </View>
    </Modal>
  );
}

/**
 * Android + short iOS sheets: dimmed overlay + sliding panel.
 */
function OverlayBottomSheetModal({
  visible,
  onRequestClose,
  onDismiss,
  title,
  subtitle,
  children,
  footer,
  allowBackdropClose,
  sheetHeightPercent,
  fitContent,
  stickyFooter,
  headerRight = null,
  liftFooterWithKeyboard = true,
  showCloseButton,
  showHeaderDivider = true,
  centerContent,
  appearance = 'default',
}) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const iosKeyboardScrollPadding = useSheetKeyboardInset(visible);
  const isGlass = appearance === 'glass';

  const { prepareOpen, runOpen, runClose, backdropStyle, sheetStyle } =
    useModalFadeBackdropSlideSheet({ motion: isGlass ? 'glass' : 'default' });
  const [mounted, setMounted] = useState(visible);
  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;
  const hasPresentedRef = useRef(false);

  const emitDismiss = useCallback(() => {
    if (!hasPresentedRef.current) return;
    hasPresentedRef.current = false;
    onDismissRef.current?.();
  }, []);

  const sheetHeight = `${Math.min(100, Math.max(30, sheetHeightPercent))}%`;
  const useStickyFooter = Boolean(stickyFooter && footer && !fitContent);
  const showGrabber = Platform.OS === 'android' && !fitContent && !isGlass;
  const footerKeyboardPadding = liftFooterWithKeyboard ? iosKeyboardScrollPadding : 0;
  const scrollKeyboardPadding = iosKeyboardScrollPadding;

  useEffect(() => {
    if (visible) {
      prepareOpen();
      setMounted(true);
    }
  }, [visible, prepareOpen]);

  useEffect(() => {
    if (!mounted) return undefined;
    if (visible) {
      return scheduleSheetOpen(runOpen);
    }
    runClose(() => setMounted(false));
    return undefined;
  }, [mounted, visible, runOpen, runClose]);

  useEffect(() => {
    if (mounted) {
      hasPresentedRef.current = true;
      return undefined;
    }
    // iOS reports dismiss from Modal.onDismiss after the host is gone.
    // Android has no onDismiss; animationType="none" removes the host on the next frame.
    if (Platform.OS === 'ios' || !hasPresentedRef.current) return undefined;
    const id = requestAnimationFrame(emitDismiss);
    return () => cancelAnimationFrame(id);
  }, [mounted, emitDismiss]);

  function closeFromBackdrop() {
    if (!allowBackdropClose) return;
    onRequestClose?.();
  }

  const scrollPaddingBottom = useMemo(
    () => Math.max(insets.bottom, 16) + 12 + scrollKeyboardPadding,
    [insets.bottom, scrollKeyboardPadding],
  );

  const fitSheetPaddingBottom = useMemo(() => Math.max(insets.bottom, 16) + 8, [insets.bottom]);

  const stickyFooterPaddingBottom = useMemo(() => Math.max(insets.bottom, 16), [insets.bottom]);

  const styles = useMemo(
    () =>
      createSharedSheetStyles(colors, insets, {
        nativePageSheet: false,
      }),
    [colors, insets],
  );

  const scrollContentStyle = useMemo(
    () => [
      styles.sheetContent,
      fitContent && styles.sheetContentFit,
      !fitContent && !useStickyFooter && { paddingBottom: scrollPaddingBottom },
      useStickyFooter && { paddingBottom: 12 + scrollKeyboardPadding },
      centerContent ? styles.centerContent : null,
    ],
    [
      styles,
      fitContent,
      scrollPaddingBottom,
      useStickyFooter,
      scrollKeyboardPadding,
      centerContent,
    ],
  );

  const headerBlock = (
    <SheetHeader
      headerRight={headerRight}
      showCloseButton={showCloseButton}
      showHeaderDivider={showHeaderDivider}
      styles={styles}
      subtitle={subtitle}
      title={title}
      onRequestClose={onRequestClose}
    />
  );

  const sheetBody = (
    <>
      {headerBlock}
      {children}
      {!useStickyFooter ? footer : null}
    </>
  );

  const sheetInner = (
    <>
      {showGrabber ? <View style={styles.grabber} /> : null}
      {fitContent ? (
        <View style={[scrollContentStyle, styles.sheetFitInner]}>{sheetBody}</View>
      ) : useStickyFooter ? (
        <>
          {headerBlock}
          <ScrollView
            automaticallyAdjustKeyboardInsets
            contentContainerStyle={scrollContentStyle}
            keyboardDismissMode="interactive"
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            style={styles.sheetScroll}
          >
            {centerContent ? <View style={styles.centerFill}>{children}</View> : children}
          </ScrollView>
          <View
            style={[
              styles.stickyFooter,
              {
                marginBottom: footerKeyboardPadding,
                paddingBottom: stickyFooterPaddingBottom,
              },
            ]}
          >
            {footer}
          </View>
        </>
      ) : (
        <ScrollView
          automaticallyAdjustKeyboardInsets
          contentContainerStyle={scrollContentStyle}
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          style={styles.sheetScroll}
        >
          {sheetBody}
        </ScrollView>
      )}
    </>
  );

  const sheetClipStyle = [
    styles.sheetClip,
    isGlass ? styles.sheetClipGlass : null,
    {
      backgroundColor: isGlass ? GLASS_CLIP_FILL : colors.shellElevated,
      paddingHorizontal: isGlass ? 20 : 16,
      paddingTop: isGlass ? 16 : showGrabber ? 8 : 16,
      paddingBottom: fitContent ? fitSheetPaddingBottom : undefined,
      ...(fitContent ? null : { flex: 1 }),
    },
  ];

  // Dim layer is visual-only (pointerEvents none). The dismiss Pressable only
  // fills the flex space *above* the sheet so BlurView / transparent sheet
  // areas cannot pass taps through to a full-screen backdrop and swallow them.
  const content = (
    <View style={styles.overlayColumn}>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.sheetBackdrop,
          backdropStyle,
          isGlass ? { backgroundColor: GLASS_BACKDROP } : null,
        ]}
      />
      <Pressable
        accessibilityRole="button"
        style={styles.backdropDismissHit}
        onPress={closeFromBackdrop}
      />
      <Animated.View
        style={[
          styles.sheetWrap,
          sheetStyle,
          isGlass ? styles.sheetWrapGlass : null,
          {
            backgroundColor: isGlass ? GLASS_SHEET_FILL : 'transparent',
            ...(fitContent
              ? {
                  marginBottom: footerKeyboardPadding,
                }
              : { height: sheetHeight, maxHeight: sheetHeight }),
          },
        ]}
      >
        {isGlass ? (
          // Glass path — call sites opt in via appearance="glass" + BOTTOM_SHEET_GLASS_ENABLED.
          <BlurView intensity={GLASS_BLUR_INTENSITY} style={sheetClipStyle} tint="dark">
            <LinearGradient
              colors={[
                'rgba(255,255,255,0.045)',
                'rgba(255,255,255,0.02)',
                'rgba(255,255,255,0.006)',
                'transparent',
              ]}
              end={{ x: 0.5, y: 1 }}
              locations={[0, 0.22, 0.55, 1]}
              pointerEvents="none"
              start={{ x: 0.5, y: 0 }}
              style={styles.glassTopGlow}
            />
            <View collapsable={false} style={styles.glassTouchLayer}>
              {sheetInner}
            </View>
          </BlurView>
        ) : (
          <View style={sheetClipStyle}>{sheetInner}</View>
        )}
      </Animated.View>
    </View>
  );

  return (
    <Modal
      animationType="none"
      statusBarTranslucent={Platform.OS === 'android'}
      transparent
      visible={mounted}
      onDismiss={emitDismiss}
      onRequestClose={onRequestClose}
    >
      <View style={styles.modalRoot}>
        <BottomSheetOverlayProvider>{content}</BottomSheetOverlayProvider>
        <ToastModalHost />
      </View>
    </Modal>
  );
}

function SheetHeader({
  title,
  subtitle,
  headerRight = null,
  showCloseButton,
  showHeaderDivider = true,
  onRequestClose,
  styles,
}) {
  const { colors } = useTheme();
  if (!title && !subtitle && !showCloseButton) return null;

  return (
    <View style={styles.header}>
      {title || showCloseButton ? (
        <View style={[styles.titleRow, !subtitle ? styles.titleRowSolo : null]}>
          {title ? (
            <AppText
              style={[
                styles.sheetTitle,
                subtitle ? styles.sheetTitleWithSubtitle : null,
                { color: colors.text },
              ]}
            >
              {title}
            </AppText>
          ) : (
            <View style={styles.titleSpacer} />
          )}
          {headerRight ? <View style={styles.headerSide}>{headerRight}</View> : null}
          {showCloseButton ? <SheetCloseButton onPress={onRequestClose} /> : null}
        </View>
      ) : null}
      {subtitle ? (
        <AppText
          style={[
            styles.sheetSubtitle,
            { color: colors.textMuted },
            showCloseButton ? styles.sheetSubtitleBesideClose : null,
          ]}
        >
          {subtitle}
        </AppText>
      ) : null}
      {title && showHeaderDivider ? (
        <View style={[styles.headerDivider, { backgroundColor: colors.border }]} />
      ) : null}
    </View>
  );
}

function createSharedSheetStyles(colors, insets, { nativePageSheet }) {
  return StyleSheet.create({
    modalRoot: {
      flex: 1,
      justifyContent: 'flex-end',
      position: 'relative',
    },
    overlayColumn: {
      flex: 1,
      justifyContent: 'flex-end',
      position: 'relative',
    },
    backdropDismissHit: {
      flex: 1,
      width: '100%',
      zIndex: 0,
    },
    nativeRoot: {
      backgroundColor: colors.shellElevated,
      flex: 1,
      paddingHorizontal: 16,
    },
    sheetBackdrop: {
      backgroundColor: 'rgba(0,0,0,0.76)',
      bottom: 0,
      left: 0,
      position: 'absolute',
      right: 0,
      top: 0,
      zIndex: 0,
    },
    sheetWrap: {
      borderTopLeftRadius: Platform.OS === 'android' ? 28 : 18,
      borderTopRightRadius: Platform.OS === 'android' ? 28 : 18,
      flexDirection: 'column',
      width: '100%',
      zIndex: 2,
    },
    sheetWrapGlass: {
      borderTopLeftRadius: GLASS_TOP_RADIUS,
      borderTopRightRadius: GLASS_TOP_RADIUS,
      elevation: 28,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: -10 },
      shadowOpacity: 0.4,
      shadowRadius: 28,
    },
    sheetClip: {
      borderTopLeftRadius: Platform.OS === 'android' ? 28 : 18,
      borderTopRightRadius: Platform.OS === 'android' ? 28 : 18,
      flexDirection: 'column',
      overflow: 'hidden',
      width: '100%',
    },
    sheetClipGlass: {
      borderTopLeftRadius: GLASS_TOP_RADIUS,
      borderTopRightRadius: GLASS_TOP_RADIUS,
      overflow: 'hidden',
    },
    glassTouchLayer: {
      alignSelf: 'stretch',
      width: '100%',
      zIndex: 3,
    },
    glassTopGlow: {
      height: 44,
      left: 0,
      position: 'absolute',
      right: 0,
      top: 0,
      zIndex: 1,
    },
    grabber: {
      alignSelf: 'center',
      backgroundColor: colors.borderStrong,
      borderRadius: 999,
      height: 4,
      marginBottom: 10,
      marginTop: 4,
      opacity: 0.7,
      width: 40,
    },
    header: {
      paddingBottom: 0,
      paddingTop: nativePageSheet ? 28 : 0,
    },
    titleRow: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: 12,
      marginBottom: 2,
    },
    titleRowSolo: {
      marginBottom: 12,
    },
    titleSpacer: {
      flex: 1,
    },
    headerSide: {
      alignItems: 'center',
      height: 44,
      justifyContent: 'center',
      width: 44,
    },
    sheetScroll: {
      flex: 1,
    },
    sheetContent: {
      flexGrow: 1,
    },
    sheetContentFit: {
      flexGrow: 0,
      flexShrink: 0,
    },
    sheetFitInner: {
      alignSelf: 'stretch',
      width: '100%',
      zIndex: 3,
    },
    centerContent: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    centerFill: {
      flexGrow: 1,
      justifyContent: 'center',
      width: '100%',
    },
    sheetTitle: {
      flex: 1,
      fontSize: nativePageSheet ? 20 : 18,
      fontWeight: '800',
      letterSpacing: nativePageSheet ? -0.3 : 0,
      marginBottom: 0,
      minWidth: 0,
    },
    sheetTitleWithSubtitle: {
      marginBottom: 0,
    },
    sheetSubtitle: {
      fontSize: 14,
      fontWeight: '500',
      lineHeight: 19,
      marginBottom: 14,
    },
    sheetSubtitleBesideClose: {
      paddingRight: 40,
    },
    headerDivider: {
      height: StyleSheet.hairlineWidth,
      marginBottom: 16,
    },
    stickyFooter: {
      paddingTop: 12,
    },
  });
}
