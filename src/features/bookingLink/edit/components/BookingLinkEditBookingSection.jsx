import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, Switch, View } from 'react-native';
import { AppText, SurfaceCard, SurfaceTextField } from '../../../../components/ui';
import {
  isAddressAutocompleteAvailable,
  LocationAutocompleteField,
  ServiceAreaFields,
} from '../../../location';
import { useTheme } from '../../../../theme';
import {
  BOOKING_SERVICE_TYPE_MOBILE,
  getBookingDefaultLanguageOptions,
  getBookingServiceTypeOptions,
  bookingServiceTypeShowsServiceArea,
  bookingServiceTypeShowsShopAddress,
} from '../constants/bookingLinkBookingTab';
import { formatServiceCoverageLabel } from '../utils/formatBookingServiceAreaLabel';
import { parseServiceAreaCityState } from '../../utils/serviceArea';
import { BookingLinkEditCustomerPolicySection } from './BookingLinkEditCustomerPolicySection';
import { BookingLinkEditInlineSegment } from './BookingLinkEditInlineSegment';
import { BookingLinkEditMobileAreaSummary } from './BookingLinkEditMobileAreaSummary';

const FIELD_SHELL = { marginBottom: 0 };

export function BookingLinkEditBookingSection({
  styles,
  rootStyle,
  locationInput,
  selectedLocation,
  locationError,
  radiusInput,
  serviceType,
  onServiceTypeChange,
  onLocationInputChange,
  onLocationSelect,
  onRadiusChange,
  shopAddressInput,
  shopAddressMode,
  onShopAddressModeChange,
  shopStreetInput,
  shopCityInput,
  shopStateInput,
  shopZipInput,
  onShopStreetInputChange,
  onShopCityInputChange,
  onShopStateInputChange,
  onShopZipInputChange,
  selectedShopLocation,
  shopAddressError,
  onShopAddressFocus,
  onShopAddressInputChange,
  onShopAddressSelect,
  shopUnitInput,
  onShopUnitInputChange,
  spanishEnabled,
  onSpanishEnabledChange,
  defaultLanguage,
  onDefaultLanguageChange,
  policyEnabled,
  onPolicyEnabledChange,
  policyInput,
  onPolicyInputChange,
}) {
  const { t } = useTranslation();
  const { colors, isDark } = useTheme();
  const serviceTypeOptions = getBookingServiceTypeOptions();
  const languageOptions = getBookingDefaultLanguageOptions();

  const showShopAddress = bookingServiceTypeShowsShopAddress(serviceType);
  const showAddressSearch = isAddressAutocompleteAvailable();
  const shopAddressIsManual = !showAddressSearch || shopAddressMode === 'manual';
  const showServiceArea = bookingServiceTypeShowsServiceArea(serviceType);
  const showMobileAreaSummary = showShopAddress && showServiceArea;

  const coverageLabel = useMemo(() => {
    const fromSelected = selectedLocation
      ? { city: selectedLocation.city, state: selectedLocation.state }
      : parseServiceAreaCityState(locationInput);
    return formatServiceCoverageLabel(fromSelected.city, fromSelected.state, radiusInput);
  }, [locationInput, radiusInput, selectedLocation]);

  const switchTrackColor = useMemo(
    () => ({ false: colors.borderStrong, true: colors.timelineCompletedFill }),
    [colors],
  );

  return (
    <View style={[styles.bookingTabSection, rootStyle]}>
      <View style={styles.bookingBlock}>
        <AppText style={styles.sectionTitle}>
          {t('bookingLink.whereYouWork')}
        </AppText>

        <SurfaceCard padding="md" style={[styles.editSectionCard, styles.bookingWhereCard]}>
          <BookingLinkEditInlineSegment
            accessibilityLabel={t('bookingLink.serviceType', 'Service type')}
            options={serviceTypeOptions}
            selectedKey={serviceType}
            styles={styles}
            onSelect={onServiceTypeChange}
          />

          {showShopAddress ? (
            <View style={styles.bookingShopFields}>
              {shopAddressIsManual ? (
                <>
                  <SurfaceTextField
                    compact
                    containerStyle={FIELD_SHELL}
                    errorText={shopAddressError}
                    label={t('bookingLink.streetAddress', 'Street address')}
                    maxLength={200}
                    placeholder="123 Main Street"
                    value={shopStreetInput}
                    onChangeText={onShopStreetInputChange}
                  />
                  <SurfaceTextField
                    compact
                    containerStyle={FIELD_SHELL}
                    label={t('bookingLink.city', 'City')}
                    maxLength={100}
                    placeholder="Austin"
                    value={shopCityInput}
                    onChangeText={onShopCityInputChange}
                  />
                  <View style={styles.locationFieldsRow}>
                    <View style={styles.locationFieldState}>
                      <SurfaceTextField
                        autoCapitalize="characters"
                        compact
                        containerStyle={FIELD_SHELL}
                        label={t('bookingLink.state', 'State')}
                        maxLength={2}
                        placeholder="TX"
                        value={shopStateInput}
                        onChangeText={onShopStateInputChange}
                      />
                    </View>
                    <View style={styles.locationFieldZip}>
                      <SurfaceTextField
                        compact
                        containerStyle={FIELD_SHELL}
                        keyboardType="number-pad"
                        label={t('bookingLink.zipCode', 'ZIP code')}
                        maxLength={5}
                        placeholder="78701"
                        value={shopZipInput}
                        onChangeText={onShopZipInputChange}
                      />
                    </View>
                  </View>
                </>
              ) : (
                <LocationAutocompleteField
                  errorText={shopAddressError}
                  label={t('bookingLink.searchAddress', 'Search address')}
                  leftIcon={null}
                  mode="customer-address"
                  placeholder={t('bookingLink.searchStreetAddress', 'Search street address')}
                  selectedLocation={selectedShopLocation}
                  showProviderFooter={false}
                  value={shopAddressInput}
                  onChangeText={onShopAddressInputChange}
                  onFocus={onShopAddressFocus}
                  onSelect={onShopAddressSelect}
                />
              )}
              <SurfaceTextField
                containerStyle={styles.infoFieldLast}
                label={t('bookingLink.unitOptional', 'Unit (optional)')}
                placeholder="Suite 4"
                value={shopUnitInput}
                onChangeText={onShopUnitInputChange}
              />
              {showAddressSearch ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => onShopAddressModeChange(shopAddressIsManual ? 'search' : 'manual')}
                >
                  {({ pressed }) => (
                    <View style={pressed ? { opacity: 0.55 } : null}>
                      <AppText style={styles.bookingShopManualLink}>
                        {shopAddressIsManual
                          ? t('common.search')
                          : t('bookingLink.enterManually', 'Enter manually')}
                      </AppText>
                    </View>
                  )}
                </Pressable>
              ) : null}
            </View>
          ) : null}

          {showMobileAreaSummary ? (
            <View style={styles.bookingMobileFieldsAfterShop}>
              <BookingLinkEditMobileAreaSummary
                coverageLabel={coverageLabel}
                errorText={locationError}
                styles={styles}
                onEdit={() => onServiceTypeChange(BOOKING_SERVICE_TYPE_MOBILE)}
              />
            </View>
          ) : null}

          {showServiceArea && !showMobileAreaSummary ? (
            <View style={styles.bookingMobileFields}>
              <ServiceAreaFields
                footer="none"
                locationError={locationError}
                locationInput={locationInput}
                locationLabel={t('bookingLink.serviceArea', 'Service area')}
                radius={radiusInput}
                selectedLocation={selectedLocation}
                onLocationInputChange={onLocationInputChange}
                onLocationSelect={onLocationSelect}
                onRadiusChange={onRadiusChange}
              />
            </View>
          ) : null}
        </SurfaceCard>
      </View>

      <View style={styles.bookingBlock}>
        <AppText style={styles.sectionTitle}>{t('bookingLink.languages')}</AppText>

        <SurfaceCard padding={spanishEnabled ? 'md' : 'sm'} style={styles.editSectionCard}>
          <View style={styles.bookingLanguageRowSolo}>
            <View style={styles.bookingLanguageLabelCol}>
              <AppText style={styles.bookingLanguageLabel}>
                {t('bookingLink.spanishLanguage')}
              </AppText>
            </View>
            <Switch
              accessibilityLabel={
                spanishEnabled
                  ? t('bookingLink.spanishEnabled', 'Spanish enabled')
                  : t('bookingLink.spanishDisabled', 'Spanish disabled')
              }
              thumbColor={isDark ? '#f8fafc' : '#f4f4f5'}
              trackColor={switchTrackColor}
              value={spanishEnabled}
              onValueChange={onSpanishEnabledChange}
            />
          </View>

          {spanishEnabled ? (
            <View style={styles.bookingLanguageDefaultRow}>
              <View style={styles.bookingLanguageLabelCol}>
                <AppText style={styles.bookingLanguageLabel}>
                  {t('bookingLink.defaultLanguage')}
                </AppText>
              </View>
              <BookingLinkEditInlineSegment
                accessibilityLabel={t('bookingLink.defaultLanguage')}
                compact
                options={languageOptions}
                selectedKey={defaultLanguage}
                styles={styles}
                onSelect={onDefaultLanguageChange}
              />
            </View>
          ) : null}
        </SurfaceCard>
      </View>

      <BookingLinkEditCustomerPolicySection
        policyEnabled={policyEnabled}
        policyInput={policyInput}
        styles={styles}
        onPolicyEnabledChange={onPolicyEnabledChange}
        onPolicyInputChange={onPolicyInputChange}
      />
    </View>
  );
}
