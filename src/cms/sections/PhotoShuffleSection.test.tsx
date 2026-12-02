import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import PhotoShuffleSection from './PhotoShuffleSection';

describe('PhotoShuffleSection', () => {
  // Its tiles swap places every 1.7s. With the browser anchoring the page to a tile, every swap
  // dragged the page along (measured on the live site: the Journal below jumped ~530px).
  it('keeps browser scroll anchoring off its moving tiles', () => {
    const { container } = render(<MemoryRouter><PhotoShuffleSection /></MemoryRouter>);
    expect(container.querySelector('section')).toHaveClass('[overflow-anchor:none]');
  });
});
