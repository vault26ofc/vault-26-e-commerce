import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import LookbookSection from './LookbookSection';
import type { CMSSection } from '../types';

const slides = [
  { id: 's1', image_url: 'a.jpg', media_type: 'image', caption: 'With product', product_slug: 'silk-shirt' },
  { id: 's2', image_url: 'b.jpg', media_type: 'image', caption: 'No product', product_slug: null },
];

// Only the lookbook_slides read is exercised; the chain resolves to the slides above.
vi.mock('@/integrations/supabase/client', () => ({
  supabase: { from: () => ({ select: () => ({ eq: () => ({ order: () => Promise.resolve({ data: slides }) }) }) }) },
}));

class IO { observe() {} unobserve() {} disconnect() {} takeRecords() { return []; } }
vi.stubGlobal('IntersectionObserver', IO);

const section = (config: Record<string, unknown>): CMSSection => ({
  id: 'j', page_slug: 'home', section_type: 'lookbook', label: 'Journal', config, position: 140, is_visible: true, is_locked: false,
});

const renderJournal = (config: Record<string, unknown>) =>
  render(<MemoryRouter><LookbookSection section={section({ heading: 'VAULT 26 JOURNAL', ...config })} /></MemoryRouter>);

describe('LookbookSection (homepage Journal)', () => {
  it('shows no button when the button text is empty', async () => {
    renderJournal({ cta_label: '' });
    await screen.findAllByText('No product');
    expect(screen.queryByRole('link', { name: /open the lookbook/i })).toBeNull();
    expect(screen.getAllByRole('link').every((a) => a.textContent?.trim())).toBe(true);
  });

  it('shows the button when it has text', async () => {
    renderJournal({ cta_label: 'Open the lookbook' });
    expect(await screen.findByRole('link', { name: 'Open the lookbook' })).toBeInTheDocument();
  });

  it('links a photo to its product, and leaves a photo without a product unlinked', async () => {
    renderJournal({ cta_label: '' });
    const withProduct = (await screen.findAllByText('With product'))[0];
    expect(withProduct.closest('a')).toHaveAttribute('href', '/products/silk-shirt');
    const noProduct = (await screen.findAllByText('No product'))[0];
    expect(noProduct.closest('a')).toBeNull();
  });
});
