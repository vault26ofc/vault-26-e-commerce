import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import PolkaBentoSection from './PolkaBentoSection';
import type { CMSSection } from '../types';

// Products come from the catalogue; the wide tile doesn't need any.
vi.mock('@/components/polka/useShopProducts', () => ({ useShopProducts: () => [] }));
class IO { observe() {} unobserve() {} disconnect() {} takeRecords() { return []; } }
vi.stubGlobal('IntersectionObserver', IO);

const section = (config: Record<string, unknown>): CMSSection => ({
  id: 'sb', page_slug: 'home', section_type: 'polka_bento', label: 'Season Board', config, position: 70, is_visible: true, is_locked: false,
});

const wideTile = () => screen.getByAltText('Lookbook').closest('a')!;

describe('PolkaBentoSection wide tile', () => {
  it('shows no button when the button text is empty', () => {
    render(<MemoryRouter><PolkaBentoSection section={section({ lookbook_image: 'w.jpg', lookbook_cta: '' })} /></MemoryRouter>);
    expect(wideTile().querySelector('span')).toBeNull();
  });

  it('shows the button when it has text, and the tile leads straight to the Journal section (/#lookbook)', () => {
    render(<MemoryRouter><PolkaBentoSection section={section({ lookbook_image: 'w.jpg', lookbook_cta: 'Open the lookbook' })} /></MemoryRouter>);
    expect(wideTile()).toHaveTextContent('Open the lookbook');
    expect(wideTile()).toHaveAttribute('href', '/#lookbook');
  });
});
