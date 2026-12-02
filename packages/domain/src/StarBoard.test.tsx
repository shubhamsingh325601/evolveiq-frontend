import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import type { Star } from '@evolveiq/api-client';
import { StarBoard } from './StarBoard';

const star = (id: string, role: 'teacher' | 'parent', description: string, daysAgo = 0): Star => ({
  id,
  studentId: 'stu-arjun',
  area: role === 'teacher' ? 'communication' : 'routines',
  description,
  givenBy: { fullName: role === 'teacher' ? 'Sunita Rao' : 'Priya Ahluwalia', role },
  createdAt: new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString(),
});

const STARS = [
  star('s1', 'teacher', 'Told the class about the museum trip without notes.'),
  star('s2', 'parent', 'Packed his bag the night before, all on his own.', 1),
  star('s3', 'teacher', 'Helped a classmate find the right page.', 2),
  star('s4', 'teacher', 'Read his poem aloud to the whole class.', 3),
];

describe('StarBoard', () => {
  it('counts only teacher stars, excludes parent entries, and shows the newest with the teacher’s words', () => {
    render(<StarBoard stars={STARS} name="Arjun" audience="family" />);

    expect(screen.getByRole('heading', { name: 'Arjun’s stars' })).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('From school')).toBeInTheDocument();
    expect(screen.queryByText(/from home/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Packed his bag/)).not.toBeInTheDocument();
    expect(screen.getByText('Told the class about the museum trip without notes.')).toBeInTheDocument();
    expect(screen.getByText('Sunita Rao, teacher · Today')).toBeInTheDocument();
  });

  it('shows every teacher star on request', async () => {
    const user = userEvent.setup();
    const fourSchoolStars = [
      ...STARS.filter((s) => s.givenBy.role === 'teacher'),
      star('s5', 'teacher', 'Shared his paints with his table.', 4),
    ];
    render(<StarBoard stars={fourSchoolStars} name="Arjun" audience="staff" />);

    expect(screen.queryByText('Shared his paints with his table.')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Show all 4 stars' }));

    expect(screen.getByText('Shared his paints with his table.')).toBeInTheDocument();
  });

  it('speaks to a student about their own stars from school', () => {
    render(<StarBoard stars={STARS.slice(0, 2)} audience="student" />);

    expect(screen.getByRole('heading', { name: 'Your stars' })).toBeInTheDocument();
    expect(screen.getByText(/Every star is something good someone noticed about you/)).toBeInTheDocument();
    expect(screen.getByText('Sunita Rao, your teacher · Today')).toBeInTheDocument();
    expect(screen.queryByText(/at home/)).not.toBeInTheDocument();
  });

  it('invites the first star when there are none', () => {
    const { container } = render(<StarBoard stars={[]} name="Lila" audience="staff" />);

    expect(within(container).getByText('0')).toBeInTheDocument();
    expect(screen.getByText(/Give Lila one when you notice something good/)).toBeInTheDocument();
  });
});
