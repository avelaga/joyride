import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Prose } from './prose';

afterEach(cleanup);

describe('Prose', () => {
  it('renders the element it is given, with its class and any of yours', () => {
    const { container } = render(
      <Prose as="article" className="post">
        <h2>Shipping</h2>
      </Prose>,
    );
    const article = container.querySelector('article');
    expect(article?.className).toBe('jr-prose post');
    expect(article?.querySelector('h2')?.textContent).toBe('Shipping');
  });

  it('defaults to a div and takes HTML from a CMS', () => {
    const { container } = render(<Prose dangerouslySetInnerHTML={{ __html: '<p>From the CMS</p>' }} />);
    expect(container.querySelector('div.jr-prose > p')?.textContent).toBe('From the CMS');
  });
});
