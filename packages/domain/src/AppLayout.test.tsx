import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppLayout } from './AppLayout';

const SECTIONS = [
  {
    items: [
      { id: 'home', label: 'Home', to: '/student/today' },
      { id: 'progress', label: 'Progress', to: '/student/progress' },
    ],
  },
];

describe('AppLayout', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('scrolls to the top when navigating to a new route', async () => {
    const user = userEvent.setup();
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});

    render(
      <MemoryRouter initialEntries={['/student/today']}>
        <AppLayout appName="EvolvIQ" roleLabel="Student" sections={SECTIONS} userName="Aarav" onSignOut={() => {}}>
          <Routes>
            <Route path="/student/today" element={<Link to="/student/progress">Go to progress</Link>} />
            <Route path="/student/progress" element={<p>My progress</p>} />
          </Routes>
        </AppLayout>
      </MemoryRouter>,
    );

    expect(scrollTo).toHaveBeenCalledWith(0, 0);
    scrollTo.mockClear();

    await user.click(screen.getByRole('link', { name: 'Go to progress' }));

    expect(screen.getByText('My progress')).toBeInTheDocument();
    expect(scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it('leaves scroll alone when navigating to an in-page hash anchor', async () => {
    const user = userEvent.setup();
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});

    render(
      <MemoryRouter initialEntries={['/student/today']}>
        <AppLayout appName="EvolvIQ" roleLabel="Student" sections={SECTIONS} userName="Aarav" onSignOut={() => {}}>
          <Routes>
            <Route path="/student/today" element={<Link to="/student/progress#details">Jump to details</Link>} />
            <Route path="/student/progress" element={<p>Progress details</p>} />
          </Routes>
        </AppLayout>
      </MemoryRouter>,
    );

    scrollTo.mockClear();

    await user.click(screen.getByRole('link', { name: 'Jump to details' }));

    expect(screen.getByText('Progress details')).toBeInTheDocument();
    expect(scrollTo).not.toHaveBeenCalled();
  });
});
