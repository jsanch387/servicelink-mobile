import { planStoredBookingImage } from '../prepareBookingImagePlan';

describe('planStoredBookingImage', () => {
  it('shrinks a gallery photo to a 1600px jpeg', () => {
    expect(
      planStoredBookingImage({
        width: 4000,
        height: 3000,
        mimeType: 'image/jpeg',
        kind: 'portfolio',
      }),
    ).toEqual({
      width: 1600,
      height: 1200,
      mimeType: 'image/jpeg',
      quality: 0.85,
      passthrough: false,
    });
  });

  it('keeps a gallery jpeg that is already within 1600', () => {
    expect(
      planStoredBookingImage({
        width: 1200,
        height: 800,
        mimeType: 'image/jpeg',
        kind: 'portfolio',
      }),
    ).toMatchObject({
      width: 1200,
      height: 800,
      mimeType: 'image/jpeg',
      passthrough: true,
    });
  });

  it('does not enlarge a small photo', () => {
    expect(
      planStoredBookingImage({
        width: 400,
        height: 300,
        mimeType: 'image/jpeg',
        kind: 'portfolio',
      }).width,
    ).toBe(400);
  });

  it('stores a cover as jpeg', () => {
    expect(
      planStoredBookingImage({
        width: 3000,
        height: 2000,
        mimeType: 'image/png',
        kind: 'banner',
      }),
    ).toMatchObject({
      width: 1600,
      mimeType: 'image/jpeg',
      quality: 0.85,
      passthrough: false,
    });
  });

  it('shrinks a png logo to 512 and keeps png', () => {
    expect(
      planStoredBookingImage({
        width: 2000,
        height: 2000,
        mimeType: 'image/png',
        kind: 'logo',
      }),
    ).toEqual({
      width: 512,
      height: 512,
      mimeType: 'image/png',
      quality: undefined,
      passthrough: false,
    });
  });

  it('turns a HEIC photo into a jpeg', () => {
    expect(
      planStoredBookingImage({
        width: 800,
        height: 600,
        mimeType: 'image/heic',
        kind: 'portfolio',
      }),
    ).toMatchObject({
      mimeType: 'image/jpeg',
      passthrough: false,
      quality: 0.85,
    });
  });
});
