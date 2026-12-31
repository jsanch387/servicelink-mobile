import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import {
  AppText,
  BottomSheetModal,
  Button,
  EchoBarsLoader,
  SubmitOutcomeError,
  SuccessConfirmation,
  RequiredFieldLabel,
  SurfaceEmailField,
  SurfaceTextField,
} from '../../../components/ui';
import { useCyclingStatusMessage } from '../../../hooks/useCyclingStatusMessage';
import { useTheme } from '../../../theme';
import {
  fireErrorHaptic,
  fireSelectionHaptic,
  fireSuccessHaptic,
} from '../../../utils/feedbackHaptics';
import { isValidEmailFormat } from '../../../utils/email';
import {
  TEAM_INVITE_EMAIL_PLACEHOLDER,
  TEAM_INVITE_NAME_PLACEHOLDER,
  getTeamMembersCopy,
} from '../constants/teamMembersCopy';
import { TeamInviteRoleDropdown } from './TeamInviteRoleDropdown';

const PENDING_INTERVAL_MS = 2200;

const DESIGN_PHASES = [
  { id: 'idle', label: 'Confirm' },
  { id: 'pending', label: 'Sending' },
  { id: 'success', label: 'Sent' },
  { id: 'error', label: 'Error' },
];

/**
 * Add member sheet — email form, then in-sheet pending / success / error.
 */
export function InviteTeamMemberSheet({
  visible,
  designPreview = false,
  onRequestClose,
  onInvite,
}) {
  const { t } = useTranslation();
  const copy = getTeamMembersCopy();
  const pendingMessages = useMemo(
    () => [t('team.sendingInvite'), t('team.emailingTheLink'), t('team.almostDone')],
    [t],
  );
  const { colors } = useTheme();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('member');
  const [nameError, setNameError] = useState(null);
  const [emailError, setEmailError] = useState(null);
  const [phase, setPhase] = useState('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [successReplayKey, setSuccessReplayKey] = useState(0);
  const busyRef = useRef(false);

  const pendingMessage = useCyclingStatusMessage(
    phase === 'pending',
    pendingMessages,
    PENDING_INTERVAL_MS,
    { loop: true },
  );

  const resetState = useCallback(() => {
    busyRef.current = false;
    setName('');
    setEmail('');
    setRole('member');
    setNameError(null);
    setEmailError(null);
    setPhase('idle');
    setErrorMessage('');
  }, []);

  useEffect(() => {
    if (!visible) {
      resetState();
    }
  }, [visible, resetState]);

  const canSend = Boolean(name.trim()) && isValidEmailFormat(email) && phase === 'idle';

  const enterSuccess = useCallback(() => {
    setPhase('success');
    setSuccessReplayKey((n) => n + 1);
    fireSuccessHaptic();
  }, []);

  const enterError = useCallback(
    (message) => {
      setErrorMessage(String(message ?? '').trim() || copy.invalidEmail);
      setPhase('error');
      fireErrorHaptic();
    },
    [copy.invalidEmail],
  );

  const handleSend = useCallback(async () => {
    if (busyRef.current || phase === 'pending') return;
    if (!name.trim()) {
      setNameError(copy.invalidName);
      return;
    }
    if (!isValidEmailFormat(email)) {
      setEmailError(copy.invalidEmail);
      return;
    }
    busyRef.current = true;
    setNameError(null);
    setEmailError(null);
    setPhase('pending');
    try {
      const result = await onInvite?.(email, name.trim(), role);
      busyRef.current = false;
      if (result?.ok) {
        enterSuccess();
        return;
      }
      enterError(result?.error);
    } catch (err) {
      busyRef.current = false;
      enterError(err?.message);
    }
  }, [
    copy.invalidEmail,
    copy.invalidName,
    email,
    enterError,
    enterSuccess,
    name,
    onInvite,
    phase,
    role,
  ]);

  const handleTryAgain = useCallback(() => {
    setErrorMessage('');
    setPhase('idle');
  }, []);

  const requestClose = useCallback(() => {
    if (phase === 'pending') return;
    onRequestClose?.();
  }, [onRequestClose, phase]);

  const setDesignPhase = useCallback(
    (next) => {
      busyRef.current = false;
      fireSelectionHaptic();
      setNameError(null);
      setEmailError(null);
      setErrorMessage(next === 'error' ? copy.invalidEmail : '');
      if (next === 'success') {
        setSuccessReplayKey((n) => n + 1);
        fireSuccessHaptic();
      } else if (next === 'error') {
        fireErrorHaptic();
      }
      setPhase(next);
    },
    [copy.invalidEmail],
  );

  const styles = useMemo(
    () =>
      StyleSheet.create({
        form: {
          alignSelf: 'stretch',
          width: '100%',
        },
        nameField: {
          marginBottom: 12,
        },
        emailField: {
          marginBottom: 12,
        },
        centered: {
          alignItems: 'center',
          width: '100%',
        },
        pendingWrap: {
          alignItems: 'center',
          gap: 16,
          width: '100%',
        },
        pendingMessage: {
          color: colors.textSecondary,
          fontSize: 15,
          fontWeight: '500',
          letterSpacing: -0.2,
          minHeight: 22,
          textAlign: 'center',
        },
        outcome: {
          alignItems: 'center',
          width: '100%',
        },
        footer: {
          justifyContent: 'center',
        },
        designRow: {
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: 8,
          justifyContent: 'center',
          paddingBottom: 10,
        },
        designChip: {
          borderColor: colors.border,
          borderRadius: 999,
          borderWidth: StyleSheet.hairlineWidth,
          paddingHorizontal: 10,
          paddingVertical: 6,
        },
        designChipActive: {
          backgroundColor: colors.buttonPrimaryBg,
          borderColor: colors.buttonPrimaryBg,
        },
        designChipText: {
          color: colors.textMuted,
          fontSize: 12,
          fontWeight: '600',
        },
        designChipTextActive: {
          color: colors.buttonPrimaryText,
        },
      }),
    [colors],
  );

  let stageContent = null;
  if (phase === 'pending') {
    stageContent = (
      <View style={styles.centered}>
        <View
          accessibilityLabel={pendingMessage || copy.pendingTitle}
          accessibilityLiveRegion="polite"
          style={styles.pendingWrap}
        >
          <EchoBarsLoader accessibilityLabel={copy.pendingTitle} size="large" />
          <AppText style={styles.pendingMessage}>{pendingMessage || copy.pendingTitle}</AppText>
        </View>
      </View>
    );
  } else if (phase === 'success') {
    stageContent = (
      <View style={styles.centered}>
        <View style={styles.outcome}>
          <SuccessConfirmation
            body={copy.successBody}
            iconAccessibilityLabel={copy.successTitle}
            replayKey={successReplayKey}
            title={copy.successTitle}
          />
        </View>
      </View>
    );
  } else if (phase === 'error') {
    stageContent = (
      <View style={styles.centered}>
        <View style={styles.outcome}>
          <SubmitOutcomeError
            iconAccessibilityLabel={copy.inviteCouldNotBeSent}
            message={errorMessage}
            showPrimaryAction={false}
            title={copy.errorTitle}
            variant="inline"
            onPrimaryAction={handleTryAgain}
          />
        </View>
      </View>
    );
  } else {
    stageContent = (
      <View style={styles.form}>
        <SurfaceTextField
          accessibilityLabel={copy.nameLabel}
          autoCapitalize="words"
          autoCorrect={false}
          autoFocus
          compact
          containerStyle={styles.nameField}
          errorText={nameError ?? undefined}
          label={<RequiredFieldLabel compact text={copy.nameLabel} />}
          maxLength={80}
          placeholder={TEAM_INVITE_NAME_PLACEHOLDER}
          returnKeyType="next"
          value={name}
          onChangeText={(next) => {
            setName(next);
            if (nameError) setNameError(null);
          }}
        />
        <SurfaceEmailField
          accessibilityLabel={copy.emailLabel}
          compact
          containerStyle={styles.emailField}
          errorText={emailError ?? undefined}
          label={<RequiredFieldLabel compact text={copy.emailLabel} />}
          placeholder={TEAM_INVITE_EMAIL_PLACEHOLDER}
          returnKeyType="done"
          value={email}
          onChangeText={(next) => {
            setEmail(next);
            if (emailError) setEmailError(null);
          }}
          onSubmitEditing={() => {
            void handleSend();
          }}
        />
        <TeamInviteRoleDropdown value={role} onChange={setRole} />
      </View>
    );
  }

  const showSend = phase === 'idle';
  const showDone = phase === 'success';
  const showTryAgain = phase === 'error';

  return (
    <BottomSheetModal
      allowBackdropClose={phase !== 'pending'}
      centerContent={phase !== 'idle'}
      liftFooterWithKeyboard={false}
      sheetHeightPercent={92}
      showCloseButton
      showHeaderDivider
      stickyFooter
      subtitle={copy.inviteSheetBody}
      footer={
        <View>
          {designPreview ? (
            <View style={styles.designRow}>
              {DESIGN_PHASES.map((item) => {
                const active = phase === item.id;
                return (
                  <Pressable
                    key={item.id}
                    accessibilityLabel={`Preview ${item.label}`}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    style={[styles.designChip, active && styles.designChipActive]}
                    onPress={() => setDesignPhase(item.id)}
                  >
                    <AppText style={[styles.designChipText, active && styles.designChipTextActive]}>
                      {item.label}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>
          ) : null}
          <View style={styles.footer}>
            {showSend ? (
              <Button
                accessibilityLabel={copy.sendButton}
                disabled={!canSend}
                fullWidth
                title={copy.sendButton}
                variant="surfaceLight"
                onPress={() => {
                  void handleSend();
                }}
              />
            ) : null}
            {showDone ? (
              <Button
                accessibilityLabel={copy.doneButton}
                fullWidth
                title={copy.doneButton}
                variant="surfaceLight"
                onPress={requestClose}
              />
            ) : null}
            {showTryAgain ? (
              <Button
                accessibilityLabel={copy.tryAgainButton}
                fullWidth
                title={copy.tryAgainButton}
                variant="surfaceLight"
                onPress={handleTryAgain}
              />
            ) : null}
          </View>
        </View>
      }
      title={copy.inviteSheetTitle}
      visible={visible}
      onRequestClose={requestClose}
    >
      {stageContent}
    </BottomSheetModal>
  );
}
