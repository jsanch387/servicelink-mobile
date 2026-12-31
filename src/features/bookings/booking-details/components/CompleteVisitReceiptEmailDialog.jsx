import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Keyboard, Pressable, StyleSheet, View } from 'react-native';
import { AppText, Button, SurfaceEmailField, SurfacePhoneField } from '../../../../components/ui';
import { useTheme } from '../../../../theme';
import { isValidEmailFormat } from '../../../../utils/email';
import { normalizePhoneForDatabase } from '../../../../utils/phone';
import { getCompleteVisitReceiptContactCopy } from '../constants/completeVisitReceiptEmailCopy';

/**
 * In-sheet contact overlay for Tap to Pay receipt capture (email and/or phone).
 *
 * @param {{
 *   visible: boolean;
 *   onClose: () => void;
 *   initialEmail?: string;
 *   initialPhone?: string;
 *   onSave: (contact: { email: string; phone: string }) => void | Promise<void>;
 * }} props
 */
export function CompleteVisitReceiptEmailDialog({
  visible,
  onClose,
  initialEmail = '',
  initialPhone = '',
  onSave,
}) {
  const { t } = useTranslation();
  const copy = getCompleteVisitReceiptContactCopy();
  const { colors } = useTheme();
  const [email, setEmail] = useState(String(initialEmail ?? '').trim());
  const [phone, setPhone] = useState(String(initialPhone ?? '').trim());
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (visible) {
      setEmail(String(initialEmail ?? '').trim());
      setPhone(String(initialPhone ?? '').trim());
      setIsSaving(false);
    }
  }, [initialEmail, initialPhone, visible]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        overlay: {
          ...StyleSheet.absoluteFillObject,
          alignItems: 'center',
          backgroundColor: colors.shell,
          justifyContent: 'center',
          paddingHorizontal: 16,
          zIndex: 20,
        },
        card: {
          alignSelf: 'stretch',
          backgroundColor: colors.cardSurface,
          borderColor: colors.border,
          borderRadius: 18,
          borderWidth: 1,
          gap: 14,
          paddingHorizontal: 20,
          paddingVertical: 20,
        },
        header: {
          gap: 4,
        },
        title: {
          color: colors.text,
          fontSize: 18,
          fontWeight: '800',
          letterSpacing: -0.25,
        },
        subtitle: {
          color: colors.textMuted,
          fontSize: 14,
          fontWeight: '500',
          lineHeight: 20,
        },
        fields: {
          gap: 10,
        },
        fieldFlush: {
          marginBottom: 0,
        },
        actions: {
          flexDirection: 'row',
          gap: 10,
          marginTop: 4,
        },
        actionGrow: {
          flex: 1,
        },
      }),
    [colors],
  );

  if (!visible) {
    return null;
  }

  const emailOk = isValidEmailFormat(email);
  const phoneDigits = normalizePhoneForDatabase(phone);
  const phoneOk = Boolean(phoneDigits);
  const canSave = (emailOk || phoneOk) && !isSaving;

  const handleSave = async () => {
    if (!canSave) {
      return;
    }
    setIsSaving(true);
    try {
      await onSave({
        email: emailOk ? email.trim() : '',
        phone: phoneOk ? phoneDigits : '',
      });
      Keyboard.dismiss();
    } catch {
      // Parent toast; keep overlay open so the user can retry.
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <View pointerEvents="auto" style={styles.overlay}>
      <Pressable
        accessibilityRole="none"
        importantForAccessibility="no-hide-descendants"
        style={StyleSheet.absoluteFillObject}
        onPress={Keyboard.dismiss}
      />
      <View style={styles.card}>
        <View style={styles.header}>
          <AppText style={styles.title}>{copy.dialogTitle}</AppText>
          <AppText style={styles.subtitle}>{copy.dialogSubtitle}</AppText>
        </View>
        <View style={styles.fields}>
          <SurfaceEmailField
            autoCapitalize="none"
            autoFocus
            containerStyle={styles.fieldFlush}
            editable={!isSaving}
            keyboardType="email-address"
            label={t('common.email')}
            placeholder={copy.emailPlaceholder}
            value={email}
            onChangeText={setEmail}
          />
          <SurfacePhoneField
            containerStyle={styles.fieldFlush}
            editable={!isSaving}
            label={t('bookings.complete.phone', { defaultValue: 'Phone' })}
            placeholder={copy.phonePlaceholder}
            value={phone}
            onChangeText={setPhone}
          />
        </View>
        <View style={styles.actions}>
          <View style={styles.actionGrow}>
            <Button
              disabled={isSaving}
              fullWidth
              title={t('common.cancel')}
              variant="secondary"
              onPress={() => {
                if (isSaving) {
                  return;
                }
                Keyboard.dismiss();
                onClose();
              }}
            />
          </View>
          <View style={styles.actionGrow}>
            <Button
              disabled={!canSave}
              fullWidth
              loading={isSaving}
              title={copy.saveLabel}
              variant="primary"
              onPress={() => {
                void handleSave();
              }}
            />
          </View>
        </View>
      </View>
    </View>
  );
}
