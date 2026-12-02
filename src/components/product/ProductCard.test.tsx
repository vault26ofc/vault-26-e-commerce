import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ProductCard from './ProductCard';
import { useWishlist } from '@/lib/store';

// framer-motion's whileInView needs IntersectionObserver, which jsdom lacks.
class IO { observe() {} unobserve() {} disconnect() {} takeRecords() { return []; } }
vi.stubGlobal('IntersectionObserver', IO);

const p = { id: 'p1', slug: 'tee', name: 'Tee', images: ['a.jpg'], price: 999 };

function renderCard() {
  return render(
    <MemoryRouter initialEntries={['/shop']}>
      <Routes>
        <Route path="/shop" element={<ProductCard p={p} />} />
        <Route path="/products/:slug" element={<p>product page</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => useWishlist.setState({ ids: [] }));

describe('ProductCard', () => {
  it('puts the heart beside the basket, outside the photo link', () => {
    renderCard();
    const heart = screen.getByRole('button', { name: /add to wishlist/i });
    expect(heart.closest('a')).toBeNull();
    expect(heart.parentElement).toContainElement(screen.getByRole('link', { name: /choose size for tee/i }));
  });

  it('toggles the wishlist without navigating', () => {
    renderCard();
    fireEvent.click(screen.getByRole('button', { name: /add to wishlist/i }));
    expect(screen.getByRole('button', { name: /remove from wishlist/i })).toBeInTheDocument();
    expect(screen.queryByText('product page')).toBeNull();
    expect(useWishlist.getState().ids).toEqual(['p1']);
  });
});
