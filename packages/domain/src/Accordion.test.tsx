import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Accordion } from '@evolveiq/ui';

describe('Accordion', () => {
  it('hides content when collapsed by default and expands on click', async () => {
    const user = userEvent.setup();

    render(
      <Accordion title="Growth Moments" badge="2 moments" defaultOpen={false}>
        <p>First milestone reached</p>
      </Accordion>,
    );

    const toggle = screen.getByRole('button', { name: /Growth Moments/ });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText('2 moments')).toBeInTheDocument();
    expect(screen.queryByText('First milestone reached')).not.toBeInTheDocument();

    await user.click(toggle);

    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('First milestone reached')).toBeInTheDocument();

    await user.click(toggle);

    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('First milestone reached')).not.toBeInTheDocument();
  });

  it('keeps header actions clickable without toggling the panel', async () => {
    const user = userEvent.setup();

    render(
      <Accordion title="What you have noticed" actions={<a href="/parent/observations">All observations</a>}>
        <p>Observation details</p>
      </Accordion>,
    );

    const toggle = screen.getByRole('button', { name: /What you have noticed/ });
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('link', { name: 'All observations' })).toBeInTheDocument();

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('link', { name: 'All observations' })).toBeInTheDocument();
  });
});
