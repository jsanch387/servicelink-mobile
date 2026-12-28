import * as Haptics from 'expo-haptics';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AppText,
  Button,
  HeaderBarSideSlot,
  HeaderTextButton,
  androidBalancedHeaderLeft,
  androidHeaderTitleBalanceRight,
} from '../../../components/ui';
import { SCREEN_GUTTER } from '../../../constants/layout';
import { ROUTES } from '../../../routes/routes';
import { FONT_FAMILIES, useTheme } from '../../../theme';
import {
  safeUserFacingMessage,
  showUserFacingErrorAlert,
} from '../../../utils/safeUserFacingMessage';
import { getSession } from '../../auth';
import { useAccountSettings } from '../../more/hooks/useAccountSettings';
import {
  deleteInvoice,
  patchInvoiceDraft,
  postInvoiceDraft,
  postSendInvoice,
} from '../api/invoiceWrites';
import { InvoiceDocument } from '../components/InvoiceDocument';
import { InvoiceHeaderDeleteButton } from '../components/InvoiceHeaderDeleteButton';
import { InvoiceHoldStage } from '../components/InvoiceHoldStage';
import {
  INVOICE_SEND_MIN_PENDING_MS,
  InvoiceSendSubmittingState,
} from '../components/InvoiceSendSubmittingState';
import { InvoiceSendSuccess } from '../components/InvoiceSendSuccess';
import { INVOICE_STATUS } from '../constants/invoiceStatuses';
import { INVOICES_QUERY_ROOT } from '../queryKeys';
import { buildInvoiceFromDraft, invoiceDraftTotal } from '../utils/createInvoiceDraft';
import { useInvoiceTaxPreview } from '../hooks/useInvoiceTaxPreview';
import { describeInvoiceSendResult, invoiceSendConfirmationBody } from '../utils/invoiceSendResult';
import { confirmDeleteInvoice } from '../utils/confirmDeleteInvoice';
import { buildInvoiceWriteBody, invoiceUuidOrNull } from '../utils/invoiceWriteBody';
import { useLeaveWhenInvoicesHidden } from '../hooks/useLeaveWhenInvoicesHidden';

export function CreateInvoicePreviewScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation();
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const { business } = useAccountSettings();
  const queryClient = useQueryClient();
  const invoiceAccess = useLeaveWhenInvoicesHidden();
  const draft = route.params?.draft ?? null;
  const [invoiceId, setInvoiceId] = useState(() => invoiceUuidOrNull(route.params?.invoiceId));

  useEffect(() => {
    const next = invoiceUuidOrNull(route.params?.invoiceId);
    if (next) setInvoiceId(next);
  }, [route.params?.invoiceId]);
  const [saving, setSaving] = useState(false);
  const [deletePhase, setDeletePhase] = useState(
    /** @type {'idle' | 'pending' | 'error'} */ ('idle'),
  );
  const [deleteError, setDeleteError] = useState('');
  const [phase, setPhase] = useState(
    /** @type {'review' | 'pending' | 'success' | 'error'} */ ('review'),
  );
  const [sendError, setSendError] = useState(null);
  const [confirmationBody, setConfirmationBody] = useState('');
  const busy = saving || phase === 'pending' || deletePhase === 'pending';
  const hideNavigationHeader =
    phase === 'pending' || phase === 'success' || phase === 'error' || deletePhase !== 'idle';
  const businessName =
    business?.business_name?.trim() ||
    t('invoices.yourBusiness', { defaultValue: 'Your business' });
  const subtotalCents = useMemo(
    () => (draft ? Math.round(invoiceDraftTotal(draft) * 100) : 0),
    [draft],
  );
  const taxPreview = useInvoiceTaxPreview({
    businessId: business?.id,
    bookingId: draft?.bookingId,
    subtotalCents,
  });
  const invoice = useMemo(() => {
    if (!draft) return null;
    return {
      ...buildInvoiceFromDraft(
        draft,
        { id: invoiceId || 'preview', number: '' },
        INVOICE_STATUS.DRAFT,
      ),
      taxCents: taxPreview.taxCents,
      taxRateBps: taxPreview.taxRateBps,
    };
  }, [draft, invoiceId, taxPreview.taxCents, taxPreview.taxRateBps]);

  const editInvoice = useCallback(() => {
    if (route.params?.fromEditor || !invoiceId) {
      navigation.goBack();
      return;
    }
    navigation.navigate(ROUTES.CREATE_INVOICE, { savedInvoiceId: invoiceId });
  }, [invoiceId, navigation, route.params?.fromEditor]);

  const cancelInvoice = useCallback(() => {
    if (route.params?.fromEditor) {
      navigation.goBack();
      return;
    }
    navigation.pop(2);
  }, [navigation, route.params?.fromEditor]);

  const returnToInvoiceList = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: INVOICES_QUERY_ROOT });
    navigation.navigate(ROUTES.MAIN_APP, {
      screen: ROUTES.MORE,
      params: { screen: ROUTES.INVOICES },
    });
  }, [navigation, queryClient]);

  const accessToken = useCallback(async () => {
    const { data } = await getSession();
    return data?.session?.access_token ?? '';
  }, []);

  const runDelete = useCallback(async () => {
    if (!invoiceId || deletePhase === 'pending') return;
    setDeleteError('');
    setDeletePhase('pending');
    const pendingMin = new Promise((resolve) => {
      setTimeout(resolve, INVOICE_SEND_MIN_PENDING_MS);
    });
    try {
      const token = await accessToken();
      const [result] = await Promise.all([deleteInvoice(token, invoiceId), pendingMin]);
      if (!result.ok) {
        setDeleteError(
          safeUserFacingMessage(result.error, {
            fallback: t('invoices.couldNotDelete', {
              defaultValue: 'Could not delete this invoice.',
            }),
          }),
        );
        setDeletePhase('error');
        return;
      }
      returnToInvoiceList();
    } catch (error) {
      setDeleteError(
        safeUserFacingMessage(error, {
          fallback: t('invoices.couldNotDelete', {
            defaultValue: 'Could not delete this invoice.',
          }),
        }),
      );
      setDeletePhase('error');
    }
  }, [accessToken, deletePhase, invoiceId, returnToInvoiceList, t]);

  const saveDraft = useCallback(async () => {
    if (!draft || busy) return;
    setSaving(true);
    try {
      const token = await accessToken();
      const body = buildInvoiceWriteBody(draft);
      const result = invoiceId
        ? await patchInvoiceDraft(token, invoiceId, body)
        : await postInvoiceDraft(token, body);
      if (!result.ok) {
        showUserFacingErrorAlert(
          t('invoices.couldNotSaveDraft', { defaultValue: 'Could not save draft' }),
          result.error,
        );
        return;
      }
      setInvoiceId(result.invoiceId);
      void queryClient.invalidateQueries({ queryKey: INVOICES_QUERY_ROOT });
      Alert.alert(
        t('invoices.draftSaved'),
        t('invoices.draftSavedBody', {
          defaultValue: 'This invoice is saved. It has not been sent.',
        }),
      );
    } finally {
      setSaving(false);
    }
  }, [accessToken, busy, draft, invoiceId, queryClient, t]);

  const sendInvoice = useCallback(async () => {
    if (!draft || saving || phase !== 'review') return;
    setSendError(null);
    setPhase('pending');
    const pendingMin = new Promise((resolve) => {
      setTimeout(resolve, INVOICE_SEND_MIN_PENDING_MS);
    });
    try {
      const token = await accessToken();
      const [result] = await Promise.all([
        postSendInvoice(token, buildInvoiceWriteBody(draft, { includeInvoiceId: true, invoiceId })),
        pendingMin,
      ]);
      if (!result.ok) {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
        setSendError(
          safeUserFacingMessage(result.error, {
            fallback: t('invoices.couldNotSend', {
              defaultValue: 'Could not send this invoice.',
            }),
          }),
        );
        setPhase('error');
        return;
      }
      setInvoiceId(result.invoiceId);
      void queryClient.invalidateQueries({ queryKey: INVOICES_QUERY_ROOT });
      const outcome = describeInvoiceSendResult(result);
      if (outcome.kind === 'failed') {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
        setSendError(outcome.message);
        setPhase('error');
        return;
      }
      setConfirmationBody(
        invoiceSendConfirmationBody(result, { customerEmail: draft.customerEmail }),
      );
      setPhase('success');
    } catch (error) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      setSendError(
        safeUserFacingMessage(error, {
          fallback: t('invoices.couldNotSend', {
            defaultValue: 'Could not send this invoice.',
          }),
        }),
      );
      setPhase('error');
    }
  }, [accessToken, draft, invoiceId, phase, queryClient, saving, t]);

  useLayoutEffect(() => {
    navigation.setOptions({
      gestureEnabled: !hideNavigationHeader,
      headerShown: !hideNavigationHeader,
      title: t('nav.invoice'),
      headerLeft: hideNavigationHeader
        ? undefined
        : androidBalancedHeaderLeft(() => (
            <HeaderTextButton
              accessibilityLabel={t('common.cancel')}
              label={t('common.cancel')}
              onPress={busy ? undefined : cancelInvoice}
            />
          )),
      headerRight: hideNavigationHeader
        ? undefined
        : invoiceId
          ? () => {
              const button = (
                <InvoiceHeaderDeleteButton
                  onPress={() => {
                    if (busy) return;
                    confirmDeleteInvoice(() => {
                      void runDelete();
                    });
                  }}
                />
              );
              if (Platform.OS !== 'android') return button;
              return <HeaderBarSideSlot align="flex-end">{button}</HeaderBarSideSlot>;
            }
          : androidHeaderTitleBalanceRight(),
    });
  }, [busy, cancelInvoice, hideNavigationHeader, invoiceId, navigation, runDelete, t]);

  useLayoutEffect(
    () => () => {
      navigation.setOptions({
        gestureEnabled: true,
        headerShown: true,
        headerLeft: undefined,
        headerRight: undefined,
      });
    },
    [navigation],
  );

  const styles = useMemo(
    () =>
      StyleSheet.create({
        root: {
          backgroundColor: colors.shell,
          flex: 1,
        },
        scroll: {
          flex: 1,
        },
        content: {
          paddingBottom: 20,
          paddingHorizontal: 12,
          paddingTop: 12,
        },
        contentSuccess: {
          alignItems: 'center',
          flexGrow: 1,
          justifyContent: 'center',
          paddingBottom: 16,
          paddingHorizontal: 12,
        },
        draftAction: {
          marginTop: 16,
        },
        footerStack: {
          backgroundColor: colors.shell,
          borderTopColor: colors.border,
          borderTopWidth: StyleSheet.hairlineWidth,
          paddingHorizontal: SCREEN_GUTTER,
          paddingTop: 16,
        },
        footer: {
          flexDirection: 'row',
          gap: 12,
        },
        footerDone: {
          flexDirection: 'column',
          gap: 0,
        },
        footerBtn: {
          flex: 1,
          minWidth: 0,
        },
        missing: {
          color: colors.textMuted,
          fontFamily: FONT_FAMILIES.medium,
          fontSize: 15,
          lineHeight: 22,
        },
      }),
    [colors],
  );

  if (invoiceAccess.isReady && !invoiceAccess.canUseInvoices) {
    return null;
  }

  if (deletePhase === 'pending' || deletePhase === 'error') {
    return (
      <SafeAreaView edges={['top', 'bottom', 'left', 'right']} style={styles.root}>
        <InvoiceHoldStage
          errorAccessibilityLabel={t('invoices.couldNotDeleteA11y', {
            defaultValue: 'Invoice could not be deleted',
          })}
          errorMessage={deletePhase === 'error' ? deleteError : ''}
          errorTitle={t('invoices.couldntDeleteInvoice', {
            defaultValue: "Couldn't delete invoice",
          })}
          pendingLabel={t('invoices.deletingInvoice')}
          onBack={() => {
            setDeleteError('');
            setDeletePhase('idle');
          }}
        />
      </SafeAreaView>
    );
  }

  if (phase === 'pending' || phase === 'error') {
    return (
      <SafeAreaView edges={['top', 'bottom', 'left', 'right']} style={styles.root}>
        <InvoiceSendSubmittingState
          active={phase === 'pending'}
          error={phase === 'error' ? sendError : null}
          onBackToReview={() => {
            setSendError(null);
            setPhase('review');
          }}
        />
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={phase === 'success' ? styles.contentSuccess : styles.content}
        showsVerticalScrollIndicator={false}
        style={styles.scroll}
      >
        {phase === 'success' ? (
          <InvoiceSendSuccess body={confirmationBody} />
        ) : invoice ? (
          <>
            <InvoiceDocument businessName={businessName} invoice={invoice} />
            <View style={styles.draftAction}>
              <Button
                accessibilityLabel={t('invoices.saveAsDraft')}
                disabled={busy}
                fullWidth
                loading={saving}
                title={t('invoices.saveAsDraft')}
                variant="secondary"
                onPress={() => void saveDraft()}
              />
            </View>
          </>
        ) : (
          <AppText style={styles.missing}>{t('invoices.notAvailable')}</AppText>
        )}
      </ScrollView>
      {phase === 'success' ? (
        <View
          style={[styles.footerStack, styles.footerDone, { paddingBottom: 12 + insets.bottom }]}
        >
          <Button
            fullWidth
            title={t('common.done')}
            variant="primary"
            onPress={returnToInvoiceList}
          />
        </View>
      ) : invoice ? (
        <View style={[styles.footerStack, { paddingBottom: 12 + insets.bottom }]}>
          <View style={styles.footer}>
            <View style={styles.footerBtn}>
              <Button
                disabled={busy}
                fullWidth
                title={t('common.edit')}
                variant="secondary"
                onPress={editInvoice}
              />
            </View>
            <View style={styles.footerBtn}>
              <Button
                disabled={busy}
                fullWidth
                iconName="paper-plane-outline"
                title={t('invoices.sendInvoice')}
                variant="primary"
                onPress={() => void sendInvoice()}
              />
            </View>
          </View>
        </View>
      ) : null}
    </View>
  );
}
