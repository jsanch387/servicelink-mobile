import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Linking, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useQueryClient } from '@tanstack/react-query';
import {
  AppText,
  Button,
  DeleteButton,
  InfoSection,
  InlineCardError,
  SurfaceCard,
} from '../../../components/ui';
import { SCREEN_GUTTER } from '../../../constants/layout';
import { ROUTES } from '../../../routes/routes';
import { useTheme } from '../../../theme';
import { canonicalNanpDigits, formatPhoneWithCountryCode } from '../../../utils/phone';
import { showUserFacingErrorAlert } from '../../../utils/safeUserFacingMessage';
import { deleteQuoteForBusiness } from '../api/quotes';
import { QuoteRequestDetailBody } from '../components/QuoteRequestDetailBody';
import { QuoteDetailSkeleton } from '../components/QuoteDetailSkeleton';
import { SentQuoteDetailBody } from '../components/SentQuoteDetailBody';
import { QUOTE_DETAIL_KIND_REQUEST } from '../constants';
import { useQuoteDetail } from '../hooks/useQuoteDetail';
import { QUOTES_QUERY_ROOT, quoteDetailQueryKey, quotesListQueryKey } from '../queryKeys';

const EMAIL_COPIED_GREEN = '#22c55e';

export function QuoteDetailScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const navigation = useNavigation();
  const route = useRoute();
  const quoteIdParam = route.params?.quoteId;
  const quoteId =
    quoteIdParam === undefined || quoteIdParam === null
      ? undefined
      : String(quoteIdParam).trim() || undefined;
  const queryClient = useQueryClient();
  const [deleting, setDeleting] = useState(false);
  const [emailCopyFeedback, setEmailCopyFeedback] = useState(false);

  useEffect(() => {
    if (!emailCopyFeedback) return undefined;
    const t = setTimeout(() => setEmailCopyFeedback(false), 2000);
    return () => clearTimeout(t);
  }, [emailCopyFeedback]);

  const {
    businessId,
    businessName,
    kind,
    model,
    isLoading,
    detailError,
    businessError,
    refetch,
    isFetching,
  } = useQuoteDetail(quoteId);
  const isRequest = kind === QUOTE_DETAIL_KIND_REQUEST;
  const isRequestRoute = route.params?.kind === QUOTE_DETAIL_KIND_REQUEST;
  const displayIsRequest = isRequest || (!kind && isRequestRoute);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: displayIsRequest ? t('quotes.quoteRequest') : t('quotes.sentQuote'),
    });
  }, [displayIsRequest, navigation, t]);

  const handleCreateQuote = useCallback(() => {
    if (!model) return;
    navigation.navigate(ROUTES.CREATE_QUOTE, {
      quoteRequestId: quoteId,
      customerName: model.customerName,
      customerEmail: String(model.email ?? '').trim(),
      customerPhone: String(model.phone ?? '').trim(),
      vehicleYear: String(model.vehicleYear ?? '').trim(),
      vehicleMake: String(model.vehicleMake ?? '').trim(),
      vehicleModel: String(model.vehicleModel ?? '').trim(),
      vehicles: Array.isArray(model.vehicles) ? model.vehicles : [],
      assets: Array.isArray(model.assets) ? model.assets : [],
      serviceName: String(model.serviceName ?? '').trim(),
      customerRequestNotes: String(model.message ?? '').trim(),
      scheduledDateYyyyMmDd: String(model.scheduledDateYyyyMmDd ?? '').trim(),
      scheduledStartTime12h: String(model.scheduledStartTime12h ?? '').trim(),
    });
  }, [model, navigation, quoteId]);

  const handleDeleteQuote = useCallback(() => {
    if (!quoteId || !businessId || deleting) return;

    const removingRequest = isRequest;
    Alert.alert(
      removingRequest ? t('quotes.removeRequestTitle') : t('quotes.deleteQuoteTitle'),
      removingRequest ? t('quotes.removeRequestBody') : t('quotes.deleteQuoteBody'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: removingRequest ? t('common.remove') : t('common.delete'),
          style: 'destructive',
          onPress: () => {
            void (async () => {
              setDeleting(true);
              try {
                const { deleted, error } = await deleteQuoteForBusiness(businessId, quoteId);
                if (error || !deleted) {
                  showUserFacingErrorAlert(t('quotes.couldNotDelete'), error, {
                    fallback: t('quotes.tryAgainInAMoment'),
                  });
                  return;
                }
                const detailKey = quoteDetailQueryKey(businessId, quoteId);
                await queryClient.cancelQueries({ queryKey: detailKey });
                queryClient.removeQueries({ queryKey: detailKey });
                await queryClient.invalidateQueries({
                  queryKey: quotesListQueryKey(businessId),
                });
                navigation.goBack();
              } finally {
                setDeleting(false);
              }
            })();
          },
        },
      ],
    );
  }, [businessId, deleting, isRequest, navigation, queryClient, quoteId, t]);

  const handleBackToQuotes = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: QUOTES_QUERY_ROOT });
    navigation.goBack();
  }, [navigation, queryClient]);

  const quoteDetailRefreshControl = useMemo(
    () => (
      <RefreshControl
        colors={[colors.accent]}
        onRefresh={() => void refetch()}
        refreshing={Boolean(isFetching && !isLoading)}
        tintColor={colors.accent}
      />
    ),
    [colors.accent, isFetching, isLoading, refetch],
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
          gap: 22,
          paddingBottom: 36,
          paddingHorizontal: SCREEN_GUTTER,
          paddingTop: 16,
        },
        actions: {
          gap: 12,
          marginTop: 4,
        },
        errorRetry: {
          marginTop: 12,
        },
        errorFooter: {
          gap: 14,
          marginTop: 8,
        },
      }),
    [colors],
  );

  const customerRows = useMemo(() => {
    if (!model) return [];
    const rows = [
      {
        key: 'name',
        icon: 'person-outline',
        value: model.customerName,
        emphasize: true,
      },
    ];
    const phoneDisplay = String(formatPhoneWithCountryCode(model.phone) ?? '').trim();
    const phoneDigits = canonicalNanpDigits(model.phone);
    if (phoneDisplay.length > 0) {
      const row = {
        key: 'phone',
        icon: 'call-outline',
        value: phoneDisplay,
      };
      if (phoneDigits.length === 10) {
        Object.assign(row, {
          accessibilityLabel: t('quotes.callPhone', { phone: phoneDisplay }),
          onPress: () => {
            void Linking.openURL(`tel:+1${phoneDigits}`);
          },
        });
      }
      rows.push(row);
    }

    const emailDisplay = String(model.email ?? '').trim();
    if (emailDisplay.length > 0) {
      rows.push({
        key: 'email',
        icon: 'mail-outline',
        value: emailDisplay,
        interactionStyle: 'none',
        accessibilityLabel: t('quotes.copyEmail', { email: emailDisplay }),
        trailing: emailCopyFeedback ? (
          <>
            <Ionicons color={EMAIL_COPIED_GREEN} name="checkmark-circle" size={18} />
            <AppText style={{ color: colors.textMuted, fontSize: 12, fontWeight: '600' }}>
              {t('quotes.copied')}
            </AppText>
          </>
        ) : (
          <Ionicons color={colors.textMuted} name="copy-outline" size={18} />
        ),
        onPress: () => {
          void (async () => {
            await Clipboard.setStringAsync(emailDisplay);
            void Haptics.selectionAsync().catch(() => {});
            setEmailCopyFeedback(true);
          })();
        },
      });
    }
    return rows;
  }, [colors.textMuted, emailCopyFeedback, model, t]);

  if (!quoteId) {
    return (
      <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.root}>
        <View style={[styles.content, { paddingTop: 20 }]}>
          <SurfaceCard padding="md">
            <InlineCardError message={t('quotes.couldNotLoadGoBack')} />
          </SurfaceCard>
        </View>
      </SafeAreaView>
    );
  }

  if (businessError) {
    return (
      <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.root}>
        <ScrollView
          contentContainerStyle={[styles.content, { paddingTop: 20 }]}
          keyboardShouldPersistTaps="handled"
          refreshControl={quoteDetailRefreshControl}
          style={styles.scroll}
        >
          <SurfaceCard padding="md">
            <InlineCardError message={businessError} />
            <Button
              accessibilityHint={t('quotes.tryLoadQuoteAgainHint')}
              accessibilityLabel={t('common.tryAgain')}
              fullWidth
              loading={Boolean(isFetching && !isLoading)}
              style={styles.errorRetry}
              title={t('common.tryAgain')}
              variant="secondary"
              onPress={() => void refetch()}
            />
          </SurfaceCard>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (isLoading && !model) {
    return (
      <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.root}>
        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={quoteDetailRefreshControl}
          showsVerticalScrollIndicator={false}
          style={styles.scroll}
        >
          <QuoteDetailSkeleton isRequest={displayIsRequest} />
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (detailError || !model || !kind) {
    return (
      <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.root}>
        <ScrollView
          contentContainerStyle={[styles.content, { paddingTop: 20 }]}
          keyboardShouldPersistTaps="handled"
          refreshControl={quoteDetailRefreshControl}
          style={styles.scroll}
        >
          <SurfaceCard padding="md">
            <InlineCardError
              message={
                detailError ?? t('quotes.couldNotLoadGoBackToQuotes')
              }
            />
            <Button
              accessibilityHint={t('quotes.tryLoadQuoteAgainHint')}
              accessibilityLabel={t('common.tryAgain')}
              fullWidth
              loading={Boolean(isFetching && !isLoading)}
              style={styles.errorRetry}
              title={t('common.tryAgain')}
              variant="secondary"
              onPress={() => void refetch()}
            />
          </SurfaceCard>
          <View style={styles.errorFooter}>
            <Button
              fullWidth
              title={t('quotes.backToQuotes')}
              variant="secondary"
              onPress={handleBackToQuotes}
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            colors={[colors.accent]}
            onRefresh={refetch}
            refreshing={isFetching && !isLoading}
            tintColor={colors.accent}
          />
        }
        showsVerticalScrollIndicator={false}
        style={styles.scroll}
      >
        {isRequest ? (
          <QuoteRequestDetailBody model={model} />
        ) : (
          <SentQuoteDetailBody
            betweenProposalAndActivity={
              <InfoSection rowGap={14} rows={customerRows} title={t('common.customer')} />
            }
            businessName={businessName}
            model={model}
          />
        )}

        <View style={styles.actions}>
          {isRequest ? (
            <Button
              fullWidth
              title={t('quotes.createQuote')}
              variant="primary"
              onPress={handleCreateQuote}
            />
          ) : null}
          <DeleteButton
            accessibilityLabel={isRequest ? t('quotes.removeRequest') : t('quotes.deleteQuote')}
            disabled={!businessId || deleting}
            loading={deleting}
            title={isRequest ? t('quotes.removeRequest') : t('quotes.deleteQuote')}
            onPress={handleDeleteQuote}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
