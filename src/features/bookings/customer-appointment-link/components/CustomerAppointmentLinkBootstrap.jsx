import { useCallback, useEffect, useState } from 'react';
import { DeviceEventEmitter } from 'react-native';
import { CUSTOMER_APPOINTMENT_LINK_REQUEST_EVENT } from '../customerAppointmentLinkEvents';
import {
  hasSeenCustomerAppointmentLink,
  markCustomerAppointmentLinkSeen,
} from '../storage/customerAppointmentLinkStorage';
import { CustomerAppointmentLinkSheet } from './CustomerAppointmentLinkSheet';

/**
 * Shows the customer appointment link sheet once per device: on app open, or after
 * creating an appointment if it has not been seen yet.
 */
export function CustomerAppointmentLinkBootstrap() {
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);

  const showIfUnseen = useCallback(async () => {
    const seen = await hasSeenCustomerAppointmentLink();
    if (!seen) {
      setVisible(true);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    void hasSeenCustomerAppointmentLink().then((seen) => {
      if (cancelled) {
        return;
      }
      if (!seen) {
        setVisible(true);
      }
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const sub = DeviceEventEmitter.addListener(CUSTOMER_APPOINTMENT_LINK_REQUEST_EVENT, () => {
      void showIfUnseen();
    });
    return () => sub.remove();
  }, [showIfUnseen]);

  const dismiss = useCallback(() => {
    setVisible(false);
    void markCustomerAppointmentLinkSeen();
  }, []);

  if (!ready) {
    return null;
  }

  return <CustomerAppointmentLinkSheet visible={visible} onDismiss={dismiss} />;
}
