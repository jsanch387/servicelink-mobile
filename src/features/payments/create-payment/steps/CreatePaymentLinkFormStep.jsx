import { useTranslation } from 'react-i18next';
import { Button } from '../../../../components/ui';
import {
  CreatePaymentAmountCard,
  useCreatePaymentCardActionVariant,
} from '../components/CreatePaymentAmountCard';
import { hasCreatePaymentNote, parseCreatePaymentAmount } from '../utils/createPaymentAmount';

export function CreatePaymentLinkFormStep({
  amount,
  note,
  onAmountChange,
  onNoteChange,
  onCreateLink,
  creating = false,
  footerPadding,
  taxCaption = null,
  totalCaption = null,
  taxPending = false,
}) {
  const { t } = useTranslation();
  const parsed = parseCreatePaymentAmount(amount);
  const canCreate = parsed != null && hasCreatePaymentNote(note) && !taxPending;
  const actionVariant = useCreatePaymentCardActionVariant();

  return (
    <CreatePaymentAmountCard
      action={
        <Button
          disabled={!canCreate || creating}
          fullWidth
          loading={creating}
          testID="create-payment-create-link"
          title={t('payments.createPaymentLink')}
          variant={actionVariant}
          onPress={onCreateLink}
        />
      }
      amount={amount}
      eyebrow={t('payments.paymentLink')}
      footerPadding={footerPadding}
      hint={t('payments.paymentLinkSubtitle')}
      note={note}
      taxCaption={taxCaption}
      testID="create-payment-link-form"
      totalCaption={totalCaption}
      onAmountChange={onAmountChange}
      onNoteChange={onNoteChange}
    />
  );
}
