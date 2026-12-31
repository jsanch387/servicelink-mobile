import { useQuery } from '@tanstack/react-query';
import { useCallback } from 'react';
import { minutesToServiceDurationHHmm } from '../../../components/ui/durationTime';
import { i18n } from '../../../i18n';
import { useAuth } from '../../auth';
import { fetchBusinessProfileForUser } from '../../home/api/homeDashboard';
import { homeBusinessProfileQueryKey } from '../../home/queryKeys';
import { fetchServiceCategories } from '../categories/api/serviceCategories';
import {
  buildCategorySelectOptionsWithNone,
  buildServiceCategoriesFromRows,
} from '../categories/utils/buildServiceCategoriesModel';
import {
  detectPriceOptionLabelColumn,
  fetchAddonAssignmentsForService,
  fetchBusinessServices,
  fetchServiceAddons,
  fetchServicePriceOptions,
} from '../api/services';
import { serviceEditorQueryKey } from '../queryKeys';
import { mapServiceAddonRowToEditorOption } from '../utils/serviceAddonModel';

function pick(row, keys) {
  for (const key of keys) {
    if (row?.[key] != null) return row[key];
  }
  return null;
}

function asNumber(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function centsToInput(cents) {
  const n = asNumber(cents);
  if (n == null || n < 0) return '';
  return (n / 100).toFixed(2);
}

function sortByOrderThenName(a, b) {
  const orderA = asNumber(a.sortOrder);
  const orderB = asNumber(b.sortOrder);
  if (orderA != null && orderB != null && orderA !== orderB) return orderA - orderB;
  if (orderA != null && orderB == null) return -1;
  if (orderA == null && orderB != null) return 1;
  return String(a.label ?? a.name ?? '').localeCompare(String(b.label ?? b.name ?? ''));
}

function mapServiceEditModel({
  serviceRow,
  priceOptionRows,
  addonRows,
  assignmentRows,
  routeService,
}) {
  const serviceId = String(pick(serviceRow, ['id']) ?? routeService?.id ?? '');
  const serviceName = String(
    pick(serviceRow, ['name', 'service_name', 'title']) ??
      routeService?.name ??
      i18n.t('common.service'),
  ).trim();
  const description = String(
    pick(serviceRow, ['description', 'details']) ?? routeService?.description ?? '',
  ).trim();
  const price = centsToInput(pick(serviceRow, ['price_cents', 'priceCents']));
  const durationHHmm =
    minutesToServiceDurationHHmm(pick(serviceRow, ['duration_minutes', 'durationMinutes'])) || '';
  const categoryIdRaw = pick(serviceRow, ['category_id', 'categoryId']);
  const categoryId =
    categoryIdRaw != null && String(categoryIdRaw).trim() !== '' ? String(categoryIdRaw) : '';

  const pricingOptions = (priceOptionRows ?? [])
    .filter((row) => {
      const rowServiceId = String(
        pick(row, ['service_id', 'business_service_id', 'serviceId']) ?? '',
      );
      return rowServiceId.length > 0 && rowServiceId === serviceId;
    })
    .map((row) => ({
      id: String(pick(row, ['id']) ?? `option-${Math.random().toString(36).slice(2)}`),
      label: String(
        pick(row, ['name', 'label', 'title']) ??
          i18n.t('services.optionFallback', { defaultValue: 'Option' }),
      ).trim(),
      price: centsToInput(pick(row, ['price_cents', 'priceCents'])),
      durationHHmm:
        minutesToServiceDurationHHmm(pick(row, ['duration_minutes', 'durationMinutes'])) || '',
      sortOrder: pick(row, ['sort_order', 'display_order', 'position']),
    }))
    .sort(sortByOrderThenName);

  const addonOptions = (addonRows ?? [])
    .map((row) => mapServiceAddonRowToEditorOption(row))
    .filter((row) => row.id.length > 0)
    .sort(sortByOrderThenName);

  const selectedAddonIds = (assignmentRows ?? [])
    .filter((row) => {
      const rowServiceId = String(
        pick(row, ['service_id', 'business_service_id', 'serviceId']) ?? '',
      );
      return rowServiceId.length > 0 && rowServiceId === serviceId;
    })
    .map((row) => String(pick(row, ['addon_id', 'service_addon_id', 'addonId']) ?? ''))
    .filter(Boolean);

  const samplePriceOptionRow =
    (priceOptionRows ?? []).find((row) => row && typeof row === 'object') ?? null;
  const priceOptionLabelKey = detectPriceOptionLabelColumn(samplePriceOptionRow);

  const priceOptionsEnabledRaw = pick(serviceRow, ['price_options_enabled', 'priceOptionsEnabled']);
  const multiPriceEnabled =
    pricingOptions.length === 0
      ? false
      : priceOptionsEnabledRaw != null
        ? Boolean(priceOptionsEnabledRaw)
        : pricingOptions.length > 1;

  return {
    serviceId,
    serviceName,
    description,
    price,
    durationHHmm,
    categoryId,
    pricingOptions,
    addonOptions,
    selectedAddonIds,
    multiPriceEnabled,
    priceOptionLabelKey,
  };
}

function mapServiceEditCategories(categoriesResult) {
  if (categoriesResult?.error) {
    return {
      categories: [],
      categorySelectOptionsWithNone: buildCategorySelectOptionsWithNone([]),
      categoriesError:
        categoriesResult.error?.message ??
        i18n.t('services.couldNotLoadCategories', { defaultValue: 'Could not load categories' }),
    };
  }
  const categories = buildServiceCategoriesFromRows(categoriesResult?.data);
  return {
    categories,
    categorySelectOptionsWithNone: buildCategorySelectOptionsWithNone(categories),
    categoriesError: null,
  };
}

export function useServiceEditData(serviceId, routeService) {
  const { user } = useAuth();
  const userId = user?.id;

  const businessQ = useQuery({
    queryKey: homeBusinessProfileQueryKey(userId),
    queryFn: async () => {
      const { data, error } = await fetchBusinessProfileForUser(userId);
      if (error)
        throw new Error(
          error.message ??
            i18n.t('services.couldNotLoadBusiness', { defaultValue: 'Could not load business' }),
        );
      return data;
    },
    enabled: Boolean(userId),
    staleTime: 60 * 1000,
    gcTime: 15 * 60 * 1000,
  });

  const businessId = businessQ.data?.id ?? null;

  const editorQ = useQuery({
    queryKey: serviceEditorQueryKey(businessId, serviceId),
    queryFn: async () => {
      const [
        { data: servicesRows, error: servicesError },
        { data: optionRows, error: optionError },
        { data: addonRows, error: addonError },
        { data: assignmentRows, error: assignmentError },
        categoriesResult,
      ] = await Promise.all([
        fetchBusinessServices(businessId),
        fetchServicePriceOptions(businessId),
        fetchServiceAddons(businessId),
        fetchAddonAssignmentsForService(serviceId),
        fetchServiceCategories(businessId),
      ]);

      const hardError = servicesError ?? optionError ?? addonError;
      if (hardError)
        throw new Error(
          hardError.message ??
            i18n.t('services.couldNotLoadServiceEditData', {
              defaultValue: 'Could not load service edit data',
            }),
        );

      const matchedService =
        (servicesRows ?? []).find((row) => String(pick(row, ['id']) ?? '') === String(serviceId)) ??
        null;

      const categoryFields = mapServiceEditCategories(categoriesResult);

      return {
        ...mapServiceEditModel({
          serviceRow: matchedService,
          priceOptionRows: optionRows ?? [],
          addonRows: addonRows ?? [],
          assignmentRows: assignmentError ? [] : (assignmentRows ?? []),
          routeService,
        }),
        ...categoryFields,
      };
    },
    enabled: Boolean(businessId && serviceId),
    staleTime: 30 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  const refetch = useCallback(async () => {
    await Promise.all([businessQ.refetch(), editorQ.refetch()]);
  }, [businessQ, editorQ]);

  const isFetching = businessQ.isFetching || editorQ.isFetching;

  return {
    businessId,
    isLoading: businessQ.isPending || editorQ.isPending,
    isFetching,
    /** Bumps when the editor query successfully refetches — use to sync local add-on UI. */
    editorDataUpdatedAt: editorQ.dataUpdatedAt,
    errorMessage: editorQ.isError
      ? (editorQ.error?.message ??
        i18n.t('services.couldNotLoadServiceDetails', {
          defaultValue: 'Could not load service details',
        }))
      : businessQ.isError
        ? (businessQ.error?.message ??
          i18n.t('services.couldNotLoadBusiness', { defaultValue: 'Could not load business' }))
        : null,
    data: editorQ.data ?? null,
    refetch,
  };
}
