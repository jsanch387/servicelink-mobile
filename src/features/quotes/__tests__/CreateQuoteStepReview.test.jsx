import { render, screen } from '@testing-library/react-native';
import { i18n } from '../../../i18n';
import { ThemeProvider, TypographyProvider } from '../../../theme';
import { CreateQuoteStepReview } from '../components/create-quote/CreateQuoteStepReview';

function renderReview() {
  return render(
    <ThemeProvider initialScheme="dark">
      <TypographyProvider>
        <CreateQuoteStepReview
          addonLines={[]}
          businessNote=""
          customerEmail="pat@example.com"
          customerName="Pat"
          customerPhoneDisplay=""
          customerRequestNotes=""
          durationHhMm="01:00"
          priceUsdText="100"
          scheduleMode="pick"
          scheduledDateYyyyMmDd="2026-09-01"
          scheduledStartTime12h="2:00 PM"
          serviceName="Detail"
          vehicleMake=""
          vehicleModel=""
          vehicleYear=""
        />
      </TypographyProvider>
    </ThemeProvider>,
  );
}

describe('CreateQuoteStepReview', () => {
  it('shows the payment choice on review', () => {
    render(
      <ThemeProvider initialScheme="dark">
        <TypographyProvider>
          <CreateQuoteStepReview
            addonLines={[]}
            businessNote=""
            customerEmail="pat@example.com"
            customerName="Pat"
            customerPhoneDisplay=""
            customerRequestNotes=""
            durationHhMm="01:00"
            paymentDepositLabel="25%"
            paymentMethods={['deposit', 'pay_in_person']}
            priceUsdText="100"
            scheduleMode="pick"
            scheduledDateYyyyMmDd="2026-09-01"
            scheduledStartTime12h="2:00 PM"
            serviceName="Detail"
            vehicleMake=""
            vehicleModel=""
            vehicleYear=""
          />
        </TypographyProvider>
      </ThemeProvider>,
    );

    expect(screen.getByText(i18n.t('quotes.paymentOptions'))).toBeTruthy();
    expect(screen.getByText(i18n.t('quotes.deposit'))).toBeTruthy();
    expect(screen.getByText('25%')).toBeTruthy();
    expect(screen.getByText(i18n.t('quotes.inPerson'))).toBeTruthy();
    expect(screen.getByText(i18n.t('quotes.onSite'))).toBeTruthy();
    expect(screen.queryByText(i18n.t('quotes.customerChooses'))).toBeNull();
  });

  it('shows duration as a field in the Schedule card', () => {
    renderReview();

    expect(screen.getByText(i18n.t('quotes.schedule'))).toBeTruthy();
    expect(screen.getByText(i18n.t('quotes.duration'))).toBeTruthy();
    expect(screen.getByText('1 hr')).toBeTruthy();
    expect(screen.queryByText(/Duration ·/)).toBeNull();
  });

  it('shows entered notes as read-only, not as an input', () => {
    render(
      <ThemeProvider initialScheme="dark">
        <TypographyProvider>
          <CreateQuoteStepReview
            addonLines={[]}
            businessNote="Includes clay bar."
            customerEmail="pat@example.com"
            customerName="Pat"
            customerPhoneDisplay=""
            customerRequestNotes="Please remove the coffee stain."
            durationHhMm="01:00"
            priceUsdText="100"
            scheduleMode="customer"
            scheduledDateYyyyMmDd=""
            scheduledStartTime12h=""
            serviceName="Detail"
            vehicleMake=""
            vehicleModel=""
            vehicleYear=""
          />
        </TypographyProvider>
      </ThemeProvider>,
    );

    expect(screen.getByText(i18n.t('quotes.notes'))).toBeTruthy();
    expect(screen.getByText(i18n.t('quotes.request'))).toBeTruthy();
    expect(screen.getByText('Please remove the coffee stain.')).toBeTruthy();
    expect(screen.queryByText('Your note')).toBeNull();
    expect(screen.getByText('Includes clay bar.')).toBeTruthy();
    expect(screen.queryByPlaceholderText(/appears on the quote/i)).toBeNull();
  });

  it('lists both vehicles when a second one is set', () => {
    render(
      <ThemeProvider initialScheme="dark">
        <TypographyProvider>
          <CreateQuoteStepReview
            addonLines={[]}
            businessNote=""
            customerEmail="pat@example.com"
            customerName="Pat"
            customerPhoneDisplay=""
            customerRequestNotes=""
            durationHhMm="01:00"
            priceUsdText="100"
            scheduleMode="customer"
            scheduledDateYyyyMmDd=""
            scheduledStartTime12h=""
            serviceName="Detail"
            vehicle2Make="GMC"
            vehicle2Model="Yukon AT4"
            vehicle2Year="2022"
            vehicleMake="GMC"
            vehicleModel="Sierra AT4"
            vehicleYear="2021"
          />
        </TypographyProvider>
      </ThemeProvider>,
    );

    expect(screen.getByText(i18n.t('quotes.vehicles'))).toBeTruthy();
    expect(screen.getByText('2021 GMC Sierra AT4')).toBeTruthy();
    expect(screen.getByText('2022 GMC Yukon AT4')).toBeTruthy();
  });

  it('previews shop tax on the proposal and the full-payment tile', () => {
    render(
      <ThemeProvider initialScheme="dark">
        <TypographyProvider>
          <CreateQuoteStepReview
            addonLines={[]}
            businessNote=""
            customerEmail="pat@example.com"
            customerName="Pat"
            customerPhoneDisplay=""
            customerRequestNotes=""
            durationHhMm="01:00"
            paymentMethods={['pay_in_full']}
            priceUsdText="85"
            scheduleMode="pick"
            scheduledDateYyyyMmDd="2026-09-01"
            scheduledStartTime12h="2:00 PM"
            serviceName="Detail"
            taxEnabled
            taxRateBps={225}
            vehicleMake=""
            vehicleModel=""
            vehicleYear=""
          />
        </TypographyProvider>
      </ThemeProvider>,
    );

    expect(screen.getByText('Detail')).toBeTruthy();
    expect(screen.getByText(i18n.t('quotes.jobPrice'))).toBeTruthy();
    expect(screen.getAllByText('$85').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('Tax (2.25%)')).toBeTruthy();
    expect(screen.getByText('$1.91')).toBeTruthy();
    expect(screen.getByText(i18n.t('quotes.total'))).toBeTruthy();
    expect(screen.getAllByText('$86.91').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText(i18n.t('quotes.fullPayment'))).toBeTruthy();
  });

  it('leaves the proposal untaxed when the shop switch is off', () => {
    renderReview();

    expect(screen.getByText('Detail')).toBeTruthy();
    expect(screen.getByText(i18n.t('quotes.total'))).toBeTruthy();
    expect(screen.getAllByText('$100').length).toBeGreaterThanOrEqual(2);
    expect(screen.queryByText(/Tax/)).toBeNull();
    expect(screen.queryByText(i18n.t('quotes.jobPrice'))).toBeNull();
  });
});
