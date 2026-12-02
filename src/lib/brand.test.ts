import { LOGO_URL } from './brand';

describe('LOGO_URL', () => {
  it('serves the logo with its transparent padding trimmed, so the mark fills its box', () => {
    expect(LOGO_URL).toMatch(/^https:\/\/res\.cloudinary\.com\/dsqeawg67\/image\/upload\/e_trim\/v1776861404\//);
  });
});
