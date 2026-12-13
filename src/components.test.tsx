import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  Button,
  CheckIcon,
  Checkbox,
  CloseIcon,
  Divider,
  IconButton,
  RadioGroup,
  Select,
  Switch,
  Label,
  Link,
  Marker,
  MetaLine,
  Panel,
  TextField,
  EXTERNAL_ARROW,
  breakpoints,
  themes,
  tokens,
  values,
} from './index';

afterEach(cleanup);

// Radix measures controls with ResizeObserver, which jsdom doesn't have
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;

describe('Button', () => {
  it('is a type="button" by default, so it never submits a form by accident', () => {
    render(<Button>Shop merch</Button>);
    expect(screen.getByRole('button')).toHaveProperty('type', 'button');
  });

  it('renders a link with href, and external adds a new tab, the arrow and words for screen readers', () => {
    render(
      <Button href="https://github.com" external>
        View on GitHub
      </Button>,
    );
    const link = screen.getByRole('link');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    expect(link.textContent).toContain(EXTERNAL_ARROW);
    expect(link.textContent).toContain('opens in a new tab');
  });

  it('pending disables the button and marks it busy', () => {
    const onClick = vi.fn();
    render(
      <Button pending onClick={onClick}>
        sending...
      </Button>,
    );
    const button = screen.getByRole('button');
    expect(button).toHaveProperty('disabled', true);
    expect(button.getAttribute('aria-busy')).toBe('true');
    expect(button.className).toContain('jr-button--pending');
  });

  it('a disabled link does nothing when clicked', () => {
    render(
      <Button href="/merch" disabled>
        Sold out
      </Button>,
    );
    const link = screen.getByRole('link');
    expect(link.getAttribute('aria-disabled')).toBe('true');
    const event = new MouseEvent('click', { bubbles: true, cancelable: true });
    link.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });

  it('renders through a custom link component', () => {
    const Custom = vi.fn((props: Record<string, unknown>) => <a data-custom {...props} />);
    render(
      <Button as={Custom} href="/about">
        About
      </Button>,
    );
    expect(screen.getByRole('link').hasAttribute('data-custom')).toBe(true);
  });
});

describe('Link', () => {
  it('current sets aria-current="page"', () => {
    render(
      <Link variant="nav" href="/merch" current>
        Merch
      </Link>,
    );
    expect(screen.getByRole('link').getAttribute('aria-current')).toBe('page');
  });
});

describe('TextField', () => {
  it('ties the label and the message to the field', () => {
    render(<TextField label="Email" hint="Only used to reply." />);
    const input = screen.getByLabelText('Email');
    const describedBy = input.getAttribute('aria-describedby')!;
    expect(document.getElementById(describedBy)?.textContent).toBe('Only used to reply.');
  });

  it('an error replaces the hint and sets aria-invalid', () => {
    render(<TextField label="Email" hint="Only used to reply." error="That address is missing its domain." />);
    const input = screen.getByLabelText('Email');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(screen.queryByText('Only used to reply.')).toBeNull();
  });

  it('multiline renders a textarea and passes changes through', () => {
    const onChange = vi.fn();
    render(<TextField label="Message" multiline onChange={onChange} />);
    const area = screen.getByLabelText('Message');
    expect(area.tagName).toBe('TEXTAREA');
    fireEvent.change(area, { target: { value: 'hi' } });
    expect(onChange).toHaveBeenCalled();
  });
});

describe('text and layout', () => {
  it('MetaLine puts a hidden separator between items only', () => {
    const { container } = render(
      <MetaLine>
        <Marker>Client</Marker>
        Photo
        {'2019'}
      </MetaLine>,
    );
    expect(container.querySelectorAll('.jr-meta-sep')).toHaveLength(2);
    expect(container.querySelector('.jr-meta-sep')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('Label, Divider and Panel render their element and classes', () => {
    const { container } = render(
      <>
        <Label as="h2">Featured work</Label>
        <Divider strength="soft" />
        <Panel outlined flush>
          text
        </Panel>
      </>,
    );
    expect(container.querySelector('h2.jr-label')).not.toBeNull();
    expect(container.querySelector('hr.jr-divider--soft')).not.toBeNull();
    expect(container.querySelector('.jr-panel--outlined.jr-panel--flush')).not.toBeNull();
  });
});

describe('form controls', () => {
  it('Checkbox toggles from its label and reports indeterminate', () => {
    const onChange = vi.fn();
    render(<Checkbox label="Email me" onCheckedChange={onChange} />);
    const box = screen.getByRole('checkbox', { name: 'Email me' });
    fireEvent.click(screen.getByText('Email me'));
    expect(onChange).toHaveBeenCalledWith(true);
    expect(box.getAttribute('aria-checked')).toBe('true');
    cleanup();
    render(<Checkbox label="All sizes" checked="indeterminate" />);
    expect(screen.getByRole('checkbox').getAttribute('aria-checked')).toBe('mixed');
  });

  it('Switch is a switch, named by its label', () => {
    render(<Switch label="Autoplay video" defaultChecked />);
    expect(screen.getByRole('switch', { name: 'Autoplay video' }).getAttribute('aria-checked')).toBe('true');
  });

  it('RadioGroup is named by its label, and a disabled option cannot be chosen', () => {
    const onChange = vi.fn();
    render(
      <RadioGroup
        label="Size"
        variant="segmented"
        defaultValue="m"
        onValueChange={onChange}
        options={[
          { value: 'm', label: 'M' },
          { value: 'xl', label: 'XL', disabled: true },
          { value: 'l', label: 'L' },
        ]}
      />,
    );
    expect(screen.getByRole('radiogroup', { name: 'Size' })).toBeTruthy();
    fireEvent.click(screen.getByRole('radio', { name: 'XL' }));
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('radio', { name: 'L' }));
    expect(onChange).toHaveBeenCalledWith('l');
  });

  it('Select is a combobox named by its label, with the error attached', () => {
    render(<Select label="Ship to" placeholder="Choose a country" options={[{ value: 'us', label: 'United States' }]} error="Choose where to ship." />);
    const trigger = screen.getByRole('combobox', { name: 'Ship to' });
    expect(trigger.getAttribute('aria-invalid')).toBe('true');
    expect(document.getElementById(trigger.getAttribute('aria-describedby')!)?.textContent).toBe('Choose where to ship.');
    expect(trigger.textContent).toContain('Choose a country');
  });

  it('IconButton is named by its label', () => {
    render(
      <IconButton label="Close">
        <CloseIcon />
      </IconButton>,
    );
    expect(screen.getByRole('button', { name: 'Close' }).getAttribute('type')).toBe('button');
  });
});

describe('icons', () => {
  it('are hidden from screen readers unless labelled', () => {
    const { container } = render(
      <>
        <CheckIcon />
        <CloseIcon label="Close" size="lg" />
      </>,
    );
    const [check, close] = container.querySelectorAll('svg');
    expect(check.getAttribute('aria-hidden')).toBe('true');
    expect(check.getAttribute('width')).toBe('16');
    expect(close.getAttribute('aria-label')).toBe('Close');
    expect(close.getAttribute('role')).toBe('img');
    expect(close.getAttribute('width')).toBe('24');
  });
});

describe('tokens', () => {
  it('exposes CSS references and resolved raw values', () => {
    expect(tokens.color.text.default).toBe('var(--jr-color-text)');
    expect(values.color.focus).toBe('#f2f2f2');
    expect(values.color.bg).toBe('#0e0e0e');
    expect(values.color.accent.on).toBe('#0e0e0e');
    expect(values.color.status.danger.default).toBe('#f2f2f2');
    expect(values.color.delta.positive).toBe('#f2f2f2');
    expect(values.radius.control).toBe('0');
    expect(breakpoints.phone).toBe('600px');
    expect(themes[0]).toEqual({ id: 'halftone', modes: ['dark', 'light'] });
  });
});
