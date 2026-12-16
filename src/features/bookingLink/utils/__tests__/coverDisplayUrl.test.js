import {
  getCoverDisplayUrl,
  getGalleryLightboxUrl,
  getGalleryThumbUrl,
  getLogoDisplayUrl,
} from '../coverDisplayUrl';

const OBJECT_URL =
  'https://example.supabase.co/storage/v1/object/public/business_images/businesses/1/banner.jpg?v=12';

describe('getCoverDisplayUrl', () => {
  it('asks Supabase to resize a public cover and drops the cache buster', () => {
    expect(getCoverDisplayUrl(OBJECT_URL)).toBe(
      'https://example.supabase.co/storage/v1/render/image/public/business_images/businesses/1/banner.jpg?width=1080&quality=70',
    );
  });

  it('leaves a non-storage url unchanged', () => {
    expect(getCoverDisplayUrl('https://example.com/cover.jpg')).toBe(
      'https://example.com/cover.jpg',
    );
  });

  it('leaves a local preview url unchanged', () => {
    expect(getCoverDisplayUrl('file:///photo.jpg')).toBe('file:///photo.jpg');
    expect(getCoverDisplayUrl('blob:photo')).toBe('blob:photo');
  });

  it('does not transform a url that is already rendered', () => {
    const rendered =
      'https://example.supabase.co/storage/v1/render/image/public/business_images/businesses/1/banner.jpg?width=1080&quality=70';
    expect(getCoverDisplayUrl(rendered)).toBe(rendered);
  });

  it('returns null when there is no cover', () => {
    expect(getCoverDisplayUrl(null)).toBeNull();
    expect(getCoverDisplayUrl('  ')).toBeNull();
  });
});

describe('booking image display urls', () => {
  const photo =
    'https://example.supabase.co/storage/v1/object/public/business_images/businesses/1/portfolio/a.jpg';

  it('uses the logo, thumb, and lightbox sizes from the booking page', () => {
    expect(getLogoDisplayUrl(photo)).toBe(
      'https://example.supabase.co/storage/v1/render/image/public/business_images/businesses/1/portfolio/a.jpg?width=256&height=256&resize=cover&quality=70',
    );
    expect(getGalleryThumbUrl(photo)).toBe(
      'https://example.supabase.co/storage/v1/render/image/public/business_images/businesses/1/portfolio/a.jpg?width=640&height=640&resize=cover&quality=70',
    );
    expect(getGalleryLightboxUrl(photo)).toBe(
      'https://example.supabase.co/storage/v1/render/image/public/business_images/businesses/1/portfolio/a.jpg?width=1200&resize=contain&quality=70',
    );
  });
});
