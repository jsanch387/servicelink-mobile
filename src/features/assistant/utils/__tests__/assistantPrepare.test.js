import { assistantCustomerMessage, peopleForAssistantSubject } from '../assistantPrepare';

describe('assistantCustomerMessage', () => {
  it('names the business and keeps the review link as a placeholder', () => {
    expect(
      assistantCustomerMessage({
        subject: 'review_followup',
        businessName: 'Northside Detail',
      }),
    ).toBe(
      'Hi, this is Northside Detail. Thank you for trusting us. If you have a moment, a review would mean a lot to us: [review link]',
    );
  });

  it('stays polite when the business name is missing', () => {
    expect(assistantCustomerMessage({ subject: 'review_followup', businessName: '  ' })).toBe(
      'Hi. Thank you for trusting us. If you have a moment, a review would mean a lot to us: [review link]',
    );
  });

  it('offers the booking link without pushing a date', () => {
    expect(
      assistantCustomerMessage({
        subject: 'rebook_checkin',
        businessName: 'Northside Detail',
        bookingUrl: 'https://myservicelink.app/northside',
      }),
    ).toBe(
      "Hi, this is Northside Detail. Hope you've been well. We'd love to see you again. You can book here whenever you'd like: https://myservicelink.app/northside",
    );
  });
});

describe('peopleForAssistantSubject', () => {
  const today = {
    reviews: [
      {
        id: 'jane:review_followup',
        customerId: 'jane',
        name: 'Jane Doe',
        detail: 'No review yet.',
        body: 'Thanks. [review link]',
      },
    ],
    checkIns: [
      {
        id: 'marco:rebook_checkin',
        customerId: 'marco',
        firstName: 'Marco',
        visitDate: 'Aug 12',
        body: 'Come back.',
      },
    ],
  };

  it('uses reviews for a review follow-up', () => {
    expect(peopleForAssistantSubject(today, 'review_followup')).toEqual([
      expect.objectContaining({
        id: 'jane:review_followup',
        customerId: 'jane',
        name: 'Jane Doe',
        visitDate: '',
        body: 'Thanks. [review link]',
      }),
    ]);
  });

  it('keeps the visit date for a rebook row', () => {
    expect(peopleForAssistantSubject(today, 'rebook_checkin')).toEqual([
      expect.objectContaining({
        name: 'Marco',
        visitDate: 'Aug 12',
        body: 'Come back.',
      }),
    ]);
  });

  it('returns nobody for an unknown subject', () => {
    expect(peopleForAssistantSubject(today, 'quotes')).toEqual([]);
  });
});
