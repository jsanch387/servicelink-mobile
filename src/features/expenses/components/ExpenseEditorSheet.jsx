import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import {
  FormBottomSheetModal,
  SurfaceTextField,
  WizardStepHeader,
  toLocalYyyyMmDd,
} from '../../../components/ui';
import { EXPENSE_CATEGORY_DEFAULT, normalizeExpenseCategory } from '../constants/expenseCategories';
import { EXPENSE_NAME_MAX_LENGTH, sanitizeExpenseNameInput } from '../utils/expenseName';
import {
  formatExpenseAmountInput,
  parseExpenseAmount,
  sanitizeExpenseAmountInput,
} from '../utils/expenseMoney';
import { ExpenseCategoryChips } from './ExpenseCategoryChips';
import { ExpenseDateField } from './ExpenseDateField';

const STEP_AMOUNT = 0;
const STEP_NAME = 1;
const STEP_DATE = 2;
const STEP_COUNT = 3;

/**
 * Add or edit a single expense: amount → name + category → date.
 *
 * @param {object} props
 * @param {boolean} props.visible
 * @param {{ id: string; name: string; amount: number; chargedOn: string } | null} [props.expense]
 * @param {() => void} props.onRequestClose
 * @param {(next: { name: string; amount: number; chargedOn: string; category: string }) => void} props.onSave
 * @param {boolean} [props.saving]
 */
export function ExpenseEditorSheet({
  visible,
  expense = null,
  onRequestClose,
  onSave,
  saving = false,
}) {
  const { t } = useTranslation();
  const isEdit = Boolean(expense?.id);
  const steps = [
    { title: t('expenses.amount'), subtitle: t('expenses.amountHint') },
    { title: t('expenses.details'), subtitle: t('expenses.detailsHint') },
    { title: t('expenses.date'), subtitle: t('expenses.dateHint') },
  ];
  const [step, setStep] = useState(STEP_AMOUNT);
  const [name, setName] = useState('');
  const [amountText, setAmountText] = useState('');
  const [chargedOn, setChargedOn] = useState(toLocalYyyyMmDd(new Date()));
  const [category, setCategory] = useState(EXPENSE_CATEGORY_DEFAULT);

  useEffect(() => {
    if (!visible) return;
    setStep(STEP_AMOUNT);
    setName(sanitizeExpenseNameInput(expense?.name ?? ''));
    setAmountText(
      expense?.amount != null && Number.isFinite(Number(expense.amount))
        ? formatExpenseAmountInput(expense.amount)
        : '',
    );
    setChargedOn(expense?.chargedOn || toLocalYyyyMmDd(new Date()));
    setCategory(normalizeExpenseCategory(expense?.category));
  }, [visible, expense]);

  const amount = parseExpenseAmount(amountText);
  const isLast = step === STEP_DATE;
  const stepMeta = steps[step] ?? steps[0];
  const canAdvance =
    step === STEP_AMOUNT
      ? amount != null
      : step === STEP_NAME
        ? name.trim().length > 0
        : Boolean(chargedOn);

  function handleSecondary() {
    if (step === STEP_AMOUNT) {
      onRequestClose();
      return;
    }
    setStep((current) => Math.max(STEP_AMOUNT, current - 1));
  }

  function handlePrimary() {
    if (saving || !canAdvance) return;
    if (!isLast) {
      setStep((current) => Math.min(STEP_DATE, current + 1));
      return;
    }
    onSave({
      name: sanitizeExpenseNameInput(name).trim(),
      amount,
      chargedOn,
      category,
    });
  }

  return (
    <FormBottomSheetModal
      cancelTitle={step === STEP_AMOUNT ? t('common.cancel') : t('common.back')}
      liftFooterWithKeyboard
      primaryDisabled={!canAdvance || saving}
      primaryLoading={saving}
      primaryTitle={isLast ? (isEdit ? t('common.save') : t('common.done')) : t('common.continue')}
      showHeaderDivider={false}
      title={isEdit ? t('expenses.expense') : t('expenses.newExpense')}
      visible={visible}
      onPrimaryPress={handlePrimary}
      onRequestClose={onRequestClose}
      onSecondaryPress={handleSecondary}
    >
      <WizardStepHeader
        compactCopy
        embedded
        progressAccessibilityLabel={
          isEdit
            ? t('expenses.editProgress', { defaultValue: 'Edit expense progress' })
            : t('expenses.newProgress', { defaultValue: 'New expense progress' })
        }
        stepCount={STEP_COUNT}
        stepIndex={step}
        style={styles.header}
        subtitle={stepMeta.subtitle}
        title={stepMeta.title}
      />

      {step === STEP_AMOUNT ? (
        <SurfaceTextField
          autoFocus
          compact
          containerStyle={styles.field}
          keyboardType="decimal-pad"
          placeholder="0"
          prefixText="$"
          value={amountText}
          onChangeText={(text) => setAmountText(sanitizeExpenseAmountInput(text))}
        />
      ) : null}

      {step === STEP_NAME ? (
        <View style={styles.nameStack}>
          <SurfaceTextField
            autoCapitalize="words"
            autoFocus
            compact
            containerStyle={styles.field}
            label={t('expenses.name')}
            maxLength={EXPENSE_NAME_MAX_LENGTH}
            placeholder={t('expenses.namePlaceholder')}
            value={name}
            onChangeText={(text) => setName(sanitizeExpenseNameInput(text))}
          />
          <ExpenseCategoryChips value={category} onChange={setCategory} />
        </View>
      ) : null}

      {step === STEP_DATE ? (
        <ExpenseDateField valueYyyyMmDd={chargedOn} onChange={setChargedOn} />
      ) : null}
    </FormBottomSheetModal>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingBottom: 20,
    paddingTop: 2,
  },
  field: {
    marginBottom: 0,
    marginTop: 0,
  },
  nameStack: {
    gap: 24,
  },
});
