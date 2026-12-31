import { Picker } from '@react-native-picker/picker';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, StyleSheet, View } from 'react-native';
import { AppText, BottomSheetModal, Button } from '../../../components/ui';
import { useTheme } from '../../../theme';
import { CatalogFeatureHowItWorksSheet } from '../../services/components/CatalogFeatureHowItWorksSheet';
import { getBookingWindowsCopy } from '../constants/bookingWindowsCopy';
import { BookingWindowRow } from './BookingWindowRow';

function labelFor(options, value, noneLabel) {
  if (value === 'none') return noneLabel;
  return options.find((option) => option.value === value)?.label ?? noneLabel;
}

/**
 * Booking timing: lead time and buffer time in separate cards.
 *
 * @param {{
 *   leadTime: string;
 *   onLeadTimeChange: (next: string) => void;
 *   bufferTime: string;
 *   onBufferTimeChange: (next: string) => void;
 *   style?: object;
 * }} props
 */
export function BookingWindowsSection({
  leadTime,
  onLeadTimeChange,
  bufferTime,
  onBufferTimeChange,
  style,
}) {
  const { t } = useTranslation();
  const copy = getBookingWindowsCopy();
  const { colors, isDark } = useTheme();
  const [pickerKind, setPickerKind] = useState(null);
  const [helpKind, setHelpKind] = useState(null);

  const pickerOptions = pickerKind === 'buffer' ? copy.bufferTimeOptions : copy.leadTimeOptions;
  const pickerValue = pickerKind === 'buffer' ? bufferTime : leadTime;
  const pickerTitle = pickerKind === 'buffer' ? copy.bufferTimeRow.title : copy.leadTimeRow.title;
  const helpCopy = helpKind === 'buffer' ? copy.bufferTimeHowItWorks : copy.leadTimeHowItWorks;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        root: {
          marginTop: 22,
        },
        titleRow: {
          marginBottom: 8,
          minHeight: 22,
        },
        sectionTitle: {
          color: colors.textSecondary,
          fontSize: 15,
          fontWeight: '600',
          letterSpacing: -0.2,
        },
        stack: {
          gap: 10,
        },
        pickerWrap: {
          marginHorizontal: -4,
          paddingBottom: Platform.OS === 'ios' ? 4 : 0,
          width: '100%',
        },
        pickerIOS: {
          height: 200,
          width: '100%',
        },
        wheelFooter: {
          marginTop: 4,
        },
      }),
    [colors],
  );

  return (
    <View style={[styles.root, style]}>
      <View style={styles.titleRow}>
        <AppText style={styles.sectionTitle}>{copy.sectionTitle}</AppText>
      </View>
      <View style={styles.stack}>
        <BookingWindowRow
          hint={copy.leadTimeRow.hint}
          infoLabel={copy.leadTimeRow.infoLabel}
          title={copy.leadTimeRow.title}
          valueLabel={labelFor(copy.leadTimeOptions, leadTime, copy.leadTimeRow.noneLabel)}
          onInfoPress={() => setHelpKind('lead')}
          onPress={() => setPickerKind('lead')}
        />
        <BookingWindowRow
          hint={copy.bufferTimeRow.hint}
          infoLabel={copy.bufferTimeRow.infoLabel}
          title={copy.bufferTimeRow.title}
          valueLabel={labelFor(copy.bufferTimeOptions, bufferTime, copy.bufferTimeRow.noneLabel)}
          onInfoPress={() => setHelpKind('buffer')}
          onPress={() => setPickerKind('buffer')}
        />
      </View>

      <BottomSheetModal
        allowBackdropClose
        fitContent
        footer={
          <View style={styles.wheelFooter}>
            <Button
              fullWidth
              title={t('common.done')}
              variant="primary"
              onPress={() => setPickerKind(null)}
            />
          </View>
        }
        showCloseButton={false}
        title={pickerTitle}
        visible={pickerKind != null}
        onRequestClose={() => setPickerKind(null)}
      >
        <View style={styles.pickerWrap}>
          <Picker
            dropdownIconColor={colors.textMuted}
            itemStyle={
              Platform.OS === 'ios'
                ? {
                    color: colors.text,
                    fontSize: 20,
                    fontWeight: '600',
                    textAlign: 'left',
                  }
                : undefined
            }
            mode={Platform.OS === 'ios' ? 'spinner' : 'dropdown'}
            selectedValue={
              pickerOptions.some((option) => option.value === pickerValue)
                ? pickerValue
                : pickerOptions[0]?.value
            }
            style={Platform.OS === 'ios' ? styles.pickerIOS : { color: colors.text, width: '100%' }}
            themeVariant={isDark ? 'dark' : 'light'}
            onValueChange={(itemValue) => {
              if (itemValue === '') return;
              const next = String(itemValue);
              if (pickerKind === 'buffer') {
                onBufferTimeChange(next);
                return;
              }
              onLeadTimeChange(next);
            }}
          >
            {pickerOptions.map((option) => (
              <Picker.Item
                key={option.value}
                color={Platform.OS === 'android' ? colors.text : undefined}
                label={
                  option.value === 'none'
                    ? pickerKind === 'buffer'
                      ? copy.bufferTimeRow.noneLabel
                      : copy.leadTimeRow.noneLabel
                    : option.label
                }
                value={option.value}
              />
            ))}
          </Picker>
        </View>
      </BottomSheetModal>

      <CatalogFeatureHowItWorksSheet
        dismissLabel={copy.dismissLabel}
        intro={helpCopy.intro}
        items={helpCopy.items}
        optionalNote={helpCopy.optionalNote}
        title={helpCopy.title}
        visible={helpKind != null}
        onRequestClose={() => setHelpKind(null)}
      />
    </View>
  );
}
