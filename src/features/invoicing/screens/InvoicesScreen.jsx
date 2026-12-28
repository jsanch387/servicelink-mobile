import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, FilterPills, InlineCardError } from '../../../components/ui';
import { SCREEN_GUTTER } from '../../../constants/layout';
import { ROUTES } from '../../../routes/routes';
import { useTheme } from '../../../theme';
import { AddInvoiceFab } from '../components/AddInvoiceFab';
import { InvoicesNonProUpsell } from '../components/InvoicesNonProUpsell';
import { InvoiceList } from '../components/InvoiceList';
import { InvoiceListSkeleton } from '../components/InvoiceListSkeleton';
import { InvoiceSearchBar } from '../components/InvoiceSearchBar';
import { CREATE_INVOICE_SOURCE } from '../constants/createInvoiceWizard';
import { INVOICE_FILTER, getInvoiceFilterOptions } from '../constants/invoiceStatuses';
import { useInvoicesList } from '../hooks/useInvoicesList';
import { filterInvoices, invoiceListEmptyCopy, searchInvoices } from '../utils/invoicePresentation';

export function InvoicesScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const filterOptions = getInvoiceFilterOptions();
  const navigation = useNavigation();
  const tabBarHeight = useBottomTabBarHeight();
  const [filter, setFilter] = useState(INVOICE_FILTER.ALL);
  const [query, setQuery] = useState('');
  const list = useInvoicesList();
  const invoices = useMemo(() => {
    const filtered = filterInvoices(list.invoices, filter);
    return searchInvoices(filtered, query);
  }, [filter, list.invoices, query]);
  const emptyCopy = invoiceListEmptyCopy(filter, query);
  const showInbox = list.isLoading || Boolean(list.error) || list.canRead;

  useEffect(() => {
    if (!list.accessReady || list.canRead || list.showUpsell) return undefined;
    const timeout = setTimeout(() => {
      if (navigation.canGoBack()) navigation.goBack();
      else navigation.navigate(ROUTES.MORE_HOME);
    }, 0);
    return () => clearTimeout(timeout);
  }, [list.accessReady, list.canRead, list.showUpsell, navigation]);
  const startNewInvoice = useCallback(() => {
    navigation.navigate(ROUTES.CREATE_INVOICE, { source: CREATE_INVOICE_SOURCE.INVOICES });
  }, [navigation]);
  const openInvoice = useCallback(
    (invoice) => {
      navigation.navigate(ROUTES.INVOICE_DETAIL, {
        invoiceId: invoice.id,
        status: invoice.status,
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
          position: 'relative',
        },
        scroll: {
          flex: 1,
        },
        content: {
          gap: 16,
          paddingBottom: 28 + Math.max(tabBarHeight, 72),
          paddingHorizontal: SCREEN_GUTTER,
          paddingTop: 16,
        },
        controls: {
          gap: 16,
        },
        errorRetry: {
          marginTop: 12,
        },
      }),
    [colors, tabBarHeight],
  );

  if (list.accessReady && !list.canRead && !list.showUpsell) {
    return null;
  }

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        style={styles.scroll}
      >
        {list.showUpsell ? <InvoicesNonProUpsell /> : null}
        {showInbox && !list.showUpsell ? (
          <View style={styles.controls}>
            <InvoiceSearchBar value={query} onChangeText={setQuery} />
            <FilterPills
              options={filterOptions}
              selectedKey={filter}
              size="large"
              onSelect={setFilter}
            />
          </View>
        ) : null}
        {!list.showUpsell && list.isLoading ? (
          <InvoiceListSkeleton />
        ) : !list.showUpsell && list.error ? (
          <View>
            <InlineCardError message={list.error} />
            <Button
              accessibilityHint={t('invoices.tryAgainHint', {
                defaultValue: 'Attempts to load invoices again',
              })}
              accessibilityLabel={t('common.tryAgain')}
              fullWidth
              loading={list.isFetching && !list.isLoading}
              style={styles.errorRetry}
              title={t('common.tryAgain')}
              variant="secondary"
              onPress={() => void list.refetch()}
            />
          </View>
        ) : list.canRead ? (
          <InvoiceList
            emptyBody={emptyCopy.body}
            emptyTitle={emptyCopy.title}
            invoices={invoices}
            onInvoicePress={openInvoice}
          />
        ) : null}
      </ScrollView>
      {list.canRead ? <AddInvoiceFab onPress={startNewInvoice} /> : null}
    </View>
  );
}
