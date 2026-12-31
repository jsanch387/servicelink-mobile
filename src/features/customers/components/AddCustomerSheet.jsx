import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import {
  AppText,
  BottomSheetModal,
  Button,
  InlineCardError,
  SurfaceEmailField,
  SurfacePhoneField,
  SurfaceTextField,
} from '../../../components/ui';
import { isValidEmailFormat } from '../../../utils/email';
import { canonicalNanpDigits, isValidUsNanpTenDigits } from '../../../utils/phone';
import { useTheme } from '../../../theme';
import { useCreateCustomer } from '../hooks/useCreateCustomer';

/** Enough for notes without an on-screen counter; trims abuse. */
const NOTES_MAX_LEN = 800;

/** Success check — readable on light + dark `shellElevated` */
const SUCCESS_GREEN = '#22c55e';

/**
 * Bottom sheet to add a CRM customer (Supabase `customers` insert; `id` from DB default).
 */
export function AddCustomerSheet({ businessId, visible, onRequestClose }) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const {
    mutateAsync: createCustomer,
    reset: resetCreateCustomer,
    isPending: isCreatingCustomer,
  } = useCreateCustomer(businessId);
  /** `'form'` → details; `'done'` → confirmation after successful insert. */
  const [phase, setPhase] = useState('form');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [submitError, setSubmitError] = useState(null);

  useEffect(() => {
    if (!visible) return;
    setPhase('form');
    setName('');
    setPhone('');
    setEmail('');
    setNotes('');
    setSubmitError(null);
    resetCreateCustomer();
  }, [visible, resetCreateCustomer]);

  const phoneDigits = useMemo(() => canonicalNanpDigits(phone), [phone]);
  const phoneValid = isValidUsNanpTenDigits(phoneDigits);
  const phoneInvalid = phoneDigits.length > 0 && !phoneValid;
  const emailTrimmed = email.trim();
  const emailInvalid = emailTrimmed.length > 0 && !isValidEmailFormat(email);

  const canSave =
    Boolean(businessId) &&
    name.trim().length > 0 &&
    phoneValid &&
    !emailInvalid &&
    notes.length <= NOTES_MAX_LEN;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        helper: {
          color: colors.textMuted,
          fontSize: 14,
          fontWeight: '500',
          lineHeight: 20,
          marginBottom: 16,
        },
        footer: {
          gap: 12,
          marginTop: 8,
          paddingTop: 8,
        },
        row: {
          flexDirection: 'row',
          gap: 12,
        },
        rowGrow: {
          flex: 1,
        },
        notesInput: {
          minHeight: 100,
        },
        confirmWrap: {
          alignItems: 'center',
          paddingBottom: 8,
          paddingTop: 12,
        },
        confirmIconWrap: {
          marginBottom: 16,
        },
        confirmTitle: {
          color: colors.text,
          fontSize: 18,
          fontWeight: '800',
          letterSpacing: -0.3,
          marginBottom: 8,
          textAlign: 'center',
        },
        confirmSub: {
          color: colors.textMuted,
          fontSize: 15,
          fontWeight: '600',
          lineHeight: 22,
          textAlign: 'center',
        },
      }),
    [colors],
  );

  function handleClose() {
    onRequestClose?.();
  }

  async function handleAdd() {
    if (!canSave) return;
    setSubmitError(null);
    try {
      await createCustomer({
        fullName: name.trim(),
        phone,
        email: email.trim(),
        notes: notes.trim(),
      });
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setPhase('done');
    } catch (e) {
      setSubmitError(e?.message ?? t('customers.couldNotAdd'));
    }
  }

  const sheetTitle = phase === 'form' ? t('customers.addCustomer') : null;

  const footer =
    phase === 'form' ? (
      <View style={styles.footer}>
        {submitError ? <InlineCardError message={submitError} /> : null}
        <View style={styles.row}>
          <View style={styles.rowGrow}>
            <Button
              fullWidth
              title={t('common.cancel')}
              variant="secondary"
              onPress={handleClose}
            />
          </View>
          <View style={styles.rowGrow}>
            <Button
              disabled={!canSave || isCreatingCustomer}
              fullWidth
              loading={isCreatingCustomer}
              title={t('common.add')}
              variant="surfaceLight"
              onPress={() => {
                void handleAdd();
              }}
            />
          </View>
        </View>
      </View>
    ) : (
      <View style={styles.footer}>
        <Button fullWidth title={t('common.done')} variant="primary" onPress={handleClose} />
      </View>
    );

  return (
    <BottomSheetModal
      footer={footer}
      sheetHeightPercent={phase === 'form' ? 92 : 44}
      title={sheetTitle}
      visible={visible}
      onRequestClose={handleClose}
    >
      {phase === 'form' ? (
        <>
          <AppText style={styles.helper}>{t('customers.addCustomerBody')}</AppText>
          <SurfaceTextField
            label={t('customers.nameRequired')}
            onChangeText={setName}
            value={name}
          />
          <SurfacePhoneField
            errorText={phoneInvalid ? t('customers.enterCompletePhone') : undefined}
            label={t('customers.phoneRequired')}
            placeholder="(555) 234-5678"
            prefixText="+1"
            value={phone}
            onChangeText={setPhone}
          />
          <SurfaceEmailField
            errorText={emailInvalid ? t('customers.enterValidEmail') : undefined}
            label={`${t('common.email')} ${t('common.optional')}`}
            leftIcon="mail-outline"
            placeholder="name@email.com"
            value={email}
            onChangeText={setEmail}
          />
          <SurfaceTextField
            label={t('customers.notesOptional')}
            maxLength={NOTES_MAX_LEN}
            multiline
            onChangeText={setNotes}
            style={styles.notesInput}
            textAlignVertical="top"
            value={notes}
          />
        </>
      ) : (
        <View style={styles.confirmWrap}>
          <View
            accessibilityLabel={t('customers.customerAddedA11y')}
            accessibilityRole="image"
            style={styles.confirmIconWrap}
          >
            <Ionicons color={SUCCESS_GREEN} name="checkmark-circle" size={64} />
          </View>
          <AppText style={styles.confirmTitle}>{t('customers.customerAdded')}</AppText>
          <AppText style={styles.confirmSub}>
            {t('customers.onYourList', { name: name.trim() })}
          </AppText>
        </View>
      )}
    </BottomSheetModal>
  );
}
