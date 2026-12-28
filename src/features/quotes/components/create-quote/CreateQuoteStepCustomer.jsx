import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SurfaceEmailField, SurfacePhoneField, SurfaceTextField } from '../../../../components/ui';
import { isValidEmailFormat } from '../../../../utils/email';
import { canonicalNanpDigits } from '../../../../utils/phone';
import {
  QUOTE_CUSTOMER_EMAIL_MAX,
  QUOTE_CUSTOMER_NAME_MAX,
} from '../../constants/createQuoteFieldLimits';
import { CreateQuoteFieldStack } from './CreateQuoteFieldStack';
import { QuoteRequiredFieldLabel } from './QuoteRequiredFieldLabel';

const FIELD_SHELL = { marginBottom: 0 };

/**
 * @param {object} props
 * @param {string} props.customerName
 * @param {(t: string) => void} props.onCustomerNameChange
 * @param {string} props.customerEmail
 * @param {(t: string) => void} props.onCustomerEmailChange
 * @param {string} props.customerPhoneDisplay
 * @param {(t: string) => void} props.onCustomerPhoneChange
 */
export function CreateQuoteStepCustomer({
  customerName,
  onCustomerNameChange,
  customerEmail,
  onCustomerEmailChange,
  customerPhoneDisplay,
  onCustomerPhoneChange,
}) {
  const { t } = useTranslation();
  const [nameBlurred, setNameBlurred] = useState(false);
  const [phoneBlurred, setPhoneBlurred] = useState(false);

  const phoneDigits = useMemo(
    () => canonicalNanpDigits(customerPhoneDisplay),
    [customerPhoneDisplay],
  );

  const nameError = useMemo(() => {
    if (customerName.trim()) return undefined;
    if (customerEmail.trim().length > 0 || phoneDigits.length > 0) {
      return t('quotes.customerNameRequired');
    }
    if (nameBlurred) return t('quotes.customerNameRequired');
    return undefined;
  }, [customerName, customerEmail, nameBlurred, phoneDigits.length, t]);

  const emailError = useMemo(() => {
    const e = customerEmail.trim();
    if (!e) return undefined;
    if (!isValidEmailFormat(e)) return t('quotes.enterValidEmail');
    return undefined;
  }, [customerEmail, t]);

  const phoneError = useMemo(() => {
    if (!phoneBlurred || phoneDigits.length === 0) return undefined;
    if (phoneDigits.length < 10) return t('quotes.enterCompletePhone');
    return undefined;
  }, [phoneBlurred, phoneDigits.length, t]);

  return (
    <CreateQuoteFieldStack>
      <SurfaceTextField
        containerStyle={FIELD_SHELL}
        errorText={nameError}
        label={<QuoteRequiredFieldLabel text={t('quotes.customerName')} />}
        maxLength={QUOTE_CUSTOMER_NAME_MAX}
        onBlur={() => setNameBlurred(true)}
        onChangeText={onCustomerNameChange}
        placeholder="Jane Doe"
        value={customerName}
      />
      <SurfaceEmailField
        containerStyle={FIELD_SHELL}
        errorText={emailError}
        label={<QuoteRequiredFieldLabel text={t('quotes.customerEmail')} />}
        maxLength={QUOTE_CUSTOMER_EMAIL_MAX}
        onChangeText={onCustomerEmailChange}
        placeholder={t('quotes.emailPlaceholder')}
        value={customerEmail}
      />
      <SurfacePhoneField
        containerStyle={FIELD_SHELL}
        errorText={phoneError}
        label={t('quotes.phone')}
        onBlur={() => setPhoneBlurred(true)}
        onChangeText={onCustomerPhoneChange}
        placeholder="(555) 123-4567"
        prefixText="+1"
        value={customerPhoneDisplay}
      />
    </CreateQuoteFieldStack>
  );
}
