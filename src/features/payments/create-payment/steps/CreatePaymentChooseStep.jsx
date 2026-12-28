import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import { WizardStepHeader } from '../../../../components/ui';
import { SCREEN_GUTTER } from '../../../../constants/layout';
import { isTapToPayUiEnabled } from '../../../tap-to-pay/constants/tapToPayFeatureFlags';
import { CreatePaymentPathCard } from '../components/CreatePaymentPathCard';
import {
  CREATE_PAYMENT_MODE,
  CREATE_PAYMENT_PAGE_PAD_TOP,
  getCreatePaymentModeCopy,
} from '../constants';

export function CreatePaymentChooseStep({ onChooseCollect, onChooseLink }) {
  const { t } = useTranslation();
  const modeCopy = getCreatePaymentModeCopy();
  const collect = modeCopy[CREATE_PAYMENT_MODE.COLLECT_NOW];
  const link = modeCopy[CREATE_PAYMENT_MODE.SEND_LINK];
  const showTapToPay = isTapToPayUiEnabled();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        scroll: {
          flexGrow: 1,
          paddingBottom: 32,
          paddingHorizontal: SCREEN_GUTTER,
          paddingTop: CREATE_PAYMENT_PAGE_PAD_TOP,
        },
        header: {
          marginBottom: 22,
        },
        pair: {
          alignItems: 'stretch',
          flexDirection: 'row',
          gap: 10,
        },
      }),
    [],
  );

  return (
    <ScrollView
      contentContainerStyle={styles.scroll}
      keyboardShouldPersistTaps="handled"
      testID="create-payment-choose"
    >
      <WizardStepHeader
        embedded
        showProgress={false}
        style={styles.header}
        subtitle={t('payments.takeAPayment')}
        title={t('payments.getPaid')}
      />
      <View style={styles.pair}>
        {showTapToPay ? (
          <CreatePaymentPathCard
            eyebrow={collect.eyebrow}
            icon={collect.icon}
            iconLibrary={collect.iconLibrary}
            subtitle={collect.subtitle}
            testID="create-payment-path-collect"
            title={collect.title}
            onPress={onChooseCollect}
          />
        ) : null}
        <CreatePaymentPathCard
          eyebrow={link.eyebrow}
          icon={link.icon}
          iconLibrary={link.iconLibrary}
          subtitle={link.subtitle}
          testID="create-payment-path-link"
          title={link.title}
          onPress={onChooseLink}
        />
      </View>
    </ScrollView>
  );
}
