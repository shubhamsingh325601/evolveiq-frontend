import { Link, useParams } from 'react-router-dom';
import {
  achievementBadges,
  addMonths,
  businessDate,
  businessMonth,
  FEATURES,
  lastSevenDays,
  MAX_GROWTH_AREAS,
  useChildAssignments,
  useChildren,
  useFamilyObservations,
  useGrowthAreas,
  useGrowthMoments,
  useHolisticIndex,
  useHonours,
  useMonthlySummary,
  useNotices,
  useStars,
  useStreak,
} from '@evolveiq/api-client';
import {
  AchievementBadges,
  firstNameOf,
  formatMonth,
  GrowthAreaList,
  GrowthMoments,
  HolisticIndexCard,
  HonourBanner,
  ObservationEntry,
  possessive,
  relativeDayPhrase,
  ReportOverviewCard,
  StarBoard,
  StarsOverTime,
  StreakIndicator,
  UpcomingEventsCard,
  yearsTracked,
} from '@evolveiq/domain';
import {
  Accordion,
  buttonClasses,
  CalendarDays,
  Check,
  ChevronRight,
  ClipboardList,
  EmptyState,
  ErrorState,
  Flame,
  LoadingState,
  NotebookPen,
  Plus,
  Quote,
  RuledList,
  RuledListItem,
  Search,
  Siren,
  Sprout,
  Star,
  StatTile,
} from '@evolveiq/ui';
import { AssignmentChecklist, type ChecklistItem } from '../../components/AssignmentChecklist';
import { ChildSwitcher } from '../../components/ChildSwitcher';
import { QuickLinkTile } from '../../components/QuickLinkTile';
import { SchoolNewsCard } from '../../components/SchoolNewsCard';

/**
 * The parent's home for one child — the Child Understanding Center. It leads
 * with the graphs and the progress, the product's headline (client feedback,
 * 28 Oct 2026): the Holistic Index and how it has moved, the counts, the
 * Holistic Report Card and the stars month by month. Then this month in plain
 * words, the stars themselves, what the school has set, what is being worked
 * on, and what the parent has noticed.
 *
 * Nothing clinical can appear here: every response a parent receives is the
 * backend's parent shape, and the family hooks copy only its fields. A star
 * carries the giver's words about something good, and nothing else.
 */
export function ChildDashboardScreen() {
  const { childId } = useParams<{ childId: string }>();
  const children = useChildren();
  const assignments = useChildAssignments(childId);
  const streak = useStreak(childId);
  const growthAreas = useGrowthAreas(childId);
  const stars = useStars(childId);
  const holistic = useHolisticIndex(childId);
  const moments = useGrowthMoments(childId);
  const observations = useFamilyObservations();
  const summary = useMonthlySummary(childId);
  const honours = useHonours();
  const notices = useNotices();

  if (children.isLoading) return <LoadingState label="Loading" />;
  const child = (children.data ?? []).find((candidate) => candidate.id === childId);
  if (children.isError || !child) {
    return (
      <ErrorState title="We could not open that child" description="Go back to your children and try again." />
    );
  }

  const firstName = firstNameOf(child.fullName);
  const newObservationPath = `/parent/observations/new?childId=${child.id}`;
  const concernPath = `${newObservationPath}&tone=concern`;
  const summaryPath = `/parent/children/${child.id}/summary`;
  const childStars = (stars.data ?? []).filter((star) => star.givenBy.role === 'teacher');

  const all = assignments.data ?? [];
  const toDo = all.filter((assignment) => !assignment.isDone);
  const done = all.filter((assignment) => assignment.isDone);
  const tasks: ChecklistItem[] = [...toDo, ...done].map((assignment) => ({
    id: assignment.id,
    title: assignment.title,
    isDone: assignment.isDone,
    detail: assignment.completedAt
      ? `Finished ${relativeDayPhrase(assignment.completedAt)}`
      : `Set ${relativeDayPhrase(assignment.assignedAt)}`,
  }));
  const finishedDays = done.flatMap((assignment) => (assignment.completedAt ? [businessDate(assignment.completedAt)] : []));
  const entries = (observations.data ?? []).filter((observation) => observation.studentId === child.id);
  const openAreas = growthAreas.data ?? [];
  const index = FEATURES.holisticIndex ? holistic.data : undefined;
  // This month's honour, or last month's while it is still news.
  const recentMonths = [businessMonth(), addMonths(businessMonth(), -1)];
  const childHonour = (honours.data ?? [])
    .filter((honour) => honour.honoree.id === child.id && recentMonths.includes(honour.month))
    .sort((a, b) => b.month.localeCompare(a.month))[0];
  const badges = achievementBadges({
    streakDays: streak.data?.days ?? 0,
    starCount: childStars.length,
    completedCount: done.length,
  });

  return (
    <div className="flex flex-col gap-8">
      <ChildSwitcher students={children.data ?? [child]} currentChildId={child.id} />

      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-ink sm:text-4xl">Parent Dashboard</h1>
          <p className="mt-2 text-sm font-medium text-ink-muted sm:text-base">
            Review {possessive(firstName)} progress and pending tasks.
          </p>
        </div>
        <Link
          to="/parent/safety"
          className="flex h-11 shrink-0 items-center gap-2 rounded-full bg-coral-700 px-4 text-sm font-black text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral-700"
        >
          <Siren className="size-4" />
          SOS
        </Link>
      </header>

      {childHonour ? <HonourBanner honour={childHonour} audience="family" /> : null}

      {index ? (
        <ReportOverviewCard
          strengths={index.strengths}
          yearsTracked={yearsTracked(index)}
          to={`/parent/children/${child.id}/report`}
        />
      ) : null}

      <AchievementBadges badges={badges} />

      {index ? <HolisticIndexCard studentName={child.fullName} index={index} /> : null}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-5">
        <StatTile
          className="col-span-2 sm:col-span-1"
          icon={Star}
          tone="star"
          label="Stars"
          value={stars.data ? childStars.length : '–'}
          detail="For good things noticed"
        />
        <StatTile icon={ClipboardList} label="To do" value={toDo.length} detail="Activities still open" />
        <StatTile icon={Check} tone="jade" label="Finished" value={done.length} detail="Activities done" />
        <StatTile
          icon={Flame}
          tone="honey"
          label="Streak"
          value={streak.data ? `${streak.data.days} ${streak.data.days === 1 ? 'day' : 'days'}` : '–'}
          detail="In a row with an activity done"
        />
        <StatTile
          icon={Sprout}
          tone="lilac"
          label="Growth areas"
          value={`${openAreas.length} of ${MAX_GROWTH_AREAS}`}
          detail="Being worked on at school"
        />
      </div>

      <StarsOverTime stars={childStars} name={firstName} audience="family" collapsible defaultOpen={false} />

      {index ? (
        <div className="flex flex-wrap gap-3">
          <Link to={`/parent/health/${child.id}`} className={buttonClasses({ size: 'sm', variant: 'secondary' })}>
            Health and care
            <ChevronRight />
          </Link>
          <Link to={`/parent/explore/${child.id}`} className={buttonClasses({ size: 'sm', variant: 'secondary' })}>
            Explore ideas
            <ChevronRight />
          </Link>
          {(children.data ?? []).length > 1 ? (
            <Link to="/parent/siblings" className={buttonClasses({ size: 'sm', variant: 'secondary' })}>
              Compare strengths
              <ChevronRight />
            </Link>
          ) : null}
        </div>
      ) : null}

      <Accordion
        title={summary.data ? formatMonth(summary.data.month) : 'This month'}
        icon={CalendarDays}
        iconClassName="text-jade-500"
        actions={
          <Link to={summaryPath} className={buttonClasses({ size: 'sm', variant: 'secondary' })}>
            Earlier months
            <ChevronRight />
          </Link>
        }
        defaultOpen
        isPlayful
      >
        <div className="flex flex-col gap-5">
          {summary.isLoading ? <LoadingState label="Writing this month’s summary" /> : null}
          {summary.data ? <Quote size="lg">{summary.data.text}</Quote> : null}
          {summary.isError ? (
            <p className="text-sm text-ink-muted">This month’s summary is not ready yet.</p>
          ) : null}
          {streak.data ? (
            <StreakIndicator days={streak.data.days} lastSevenDays={lastSevenDays(finishedDays, businessDate())} />
          ) : null}
        </div>
      </Accordion>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-6">
        <div className="flex flex-col gap-8">
          <StarBoard stars={childStars} name={firstName} audience="family" isLoading={stars.isLoading} collapsible defaultOpen />
          <GrowthMoments
            moments={moments.data ?? []}
            name={firstName}
            audience="family"
            isLoading={moments.isLoading}
            collapsible
            defaultOpen={false}
          />

          <Accordion
            title="Pending actions and tasks"
            icon={ClipboardList}
            badge={toDo.length > 0 ? `${toDo.length} to do` : `${tasks.length} total`}
            defaultOpen
            isPlayful
          >
            {assignments.isLoading ? <LoadingState /> : null}
            {tasks.length === 0 && !assignments.isLoading ? (
              <EmptyState
                icon={ClipboardList}
                title="Nothing set right now"
                description={`When ${possessive(firstName)} school sets an activity, it shows up here.`}
              />
            ) : (
              <AssignmentChecklist variant="parent" items={tasks} />
            )}
          </Accordion>
        </div>

        <div className="flex flex-col gap-8">
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <QuickLinkTile
              to={concernPath}
              label="Raise a concern"
              icon={Search}
              iconClassName="border-lilac-100 bg-lilac-50 text-lilac-600"
            />
            <QuickLinkTile
              to={summaryPath}
              label="Monthly summary"
              icon={CalendarDays}
              iconClassName="border-jade-100 bg-jade-50 text-jade-600"
            />
          </div>

          <UpcomingEventsCard notices={notices.data ?? []} to="/parent/notices" collapsible defaultOpen={false} />
          <SchoolNewsCard notices={notices.data ?? []} honours={honours.data ?? []} to="/parent/notices" collapsible defaultOpen />

          <Accordion
            title="What we are working on"
            icon={Sprout}
            iconClassName="text-jade-500"
            badge={`${openAreas.length} of ${MAX_GROWTH_AREAS}`}
            defaultOpen
            isPlayful
          >
            {openAreas.length === 0 && !growthAreas.isLoading ? (
              <EmptyState
                icon={Sprout}
                title="No growth areas yet"
                description="The school counsellor opens one only after reviewing a concern."
              />
            ) : (
              <GrowthAreaList growthAreas={openAreas} />
            )}
          </Accordion>
        </div>
      </div>

      <Accordion
        title="What you have noticed"
        icon={NotebookPen}
        iconClassName="text-lilac-500"
        badge={entries.length > 0 ? `${entries.length} recorded` : undefined}
        actions={
          <div className="flex flex-wrap gap-2">
            <Link to="/parent/observations" className={buttonClasses({ size: 'sm', variant: 'secondary' })}>
              All observations
              <ChevronRight />
            </Link>
            <Link to={newObservationPath} className={buttonClasses({ size: 'sm', variant: 'secondary' })}>
              <Plus />
              Add an observation
            </Link>
          </div>
        }
        defaultOpen={false}
        isPlayful
      >
        {entries.length === 0 && !observations.isLoading ? (
          <EmptyState
            icon={NotebookPen}
            title="Nothing recorded yet"
            description={`Write down something to look into about ${firstName}.`}
          />
        ) : (
          <RuledList>
            {entries.map((observation) => (
              <RuledListItem
                key={observation.id}
                tone={observation.tone === 'positive' ? 'star' : observation.status === 'pending' ? 'pending' : 'default'}
              >
                <ObservationEntry observation={observation} audience="family" authorName="You" />
              </RuledListItem>
            ))}
          </RuledList>
        )}
      </Accordion>
    </div>
  );
}
