'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { PenLine } from 'lucide-react';
import { PetitionGovernmentPanel } from '../../../components/petition-government';
import { PetitionPromotePanel } from '../../../components/petition-promote-panel';
import { OfficialResponseTimeline } from '../../../components/official-response-timeline';
import { CommunityInsightsPanel } from '../../../components/community-insights-panel';
import { PetitionEndorsements } from '../../../components/petition-endorsements';
import { PetitionMilestones } from '../../../components/petition-milestones';
import { LivePetitionStats } from '../../../components/live-petition-stats';
import { Card } from '../../../components/ui/card';
import { CommentForm } from './comment-form';
import { SignForm } from './sign-form';

type Petition = {
  id: string;
  title: string;
  imageUrl?: string;
  description: string;
  summary: string;
  signaturesCount: number;
  todaySignatures: number;
  goal: number;
  category?: string | null;
  petitionType?: string | null;
  impactScope?: string | null;
  county?: string | null;
  district?: string | null;
  community?: string | null;
};

type PetitionUpdate = { id: string; title: string; body: string; createdAt: string };
type PetitionComment = { id: string; authorName: string; body: string; createdAt: string };

function renderDescriptionLine(line: string, index: number) {
  const youtubeMatch = line.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  if (youtubeMatch) {
    return (
      <div key={index} className="my-4 aspect-video overflow-hidden rounded-xl">
        <iframe src={`https://www.youtube.com/embed/${youtubeMatch[1]}`} className="h-full w-full" allowFullScreen title={`video-${index}`} />
      </div>
    );
  }
  if (/\.(jpg|jpeg|png|gif|webp)(\?.*)?$/i.test(line) && line.startsWith('http')) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img key={index} src={line} alt="" className="my-4 w-full rounded-xl object-cover" />;
  }
  if (/\.(mp4|webm|mov)(\?.*)?$/i.test(line) && line.startsWith('http')) {
    return <video key={index} src={line} controls className="my-4 w-full rounded-xl" />;
  }
  return <span key={index}>{line}<br /></span>;
}

export function PetitionClientPage({ id }: { id: string }) {
  const [petition, setPetition] = useState<Petition | null>(null);
  const [updates, setUpdates] = useState<PetitionUpdate[]>([]);
  const [comments, setComments] = useState<PetitionComment[]>([]);
  const [state, setState] = useState<'loading' | 'found' | 'not-found'>('loading');
  const searchParams = useSearchParams();
  const checkoutResult = searchParams.get('checkout');

  useEffect(() => {
    const apiBase = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

    Promise.all([
      fetch(`${apiBase}/petitions/${id}`).then(r => r.ok ? r.json() : null).catch(() => null),
      fetch(`${apiBase}/petitions/${id}/updates`).then(r => r.ok ? r.json() : []).catch(() => []),
      fetch(`${apiBase}/petitions/${id}/comments`).then(r => r.ok ? r.json() : []).catch(() => []),
    ]).then(([p, u, c]) => {
      if (!p) { setState('not-found'); return; }
      setPetition(p as Petition);
      setUpdates(u as PetitionUpdate[]);
      setComments(c as PetitionComment[]);
      setState('found');
    });
  }, [id]);

  if (state === 'loading') {
    return (
      <main className="min-h-screen bg-zinc-50 dark:bg-neutral-950">
        <div className="mx-auto max-w-6xl px-4 py-10">
          <div className="grid gap-6 md:grid-cols-[1fr_340px]">
            <div className="min-w-0 space-y-5">
              <div className="h-64 animate-pulse rounded-3xl bg-zinc-200 dark:bg-neutral-800" />
              <div className="h-48 animate-pulse rounded-3xl bg-zinc-200 dark:bg-neutral-800" />
            </div>
            <div className="min-w-0 h-64 animate-pulse rounded-3xl bg-zinc-200 dark:bg-neutral-800" />
          </div>
        </div>
      </main>
    );
  }

  if (state === 'not-found' || !petition) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-neutral-950">
        <div className="mx-auto max-w-md px-4 py-16 text-center">
          <Card rounded="3xl" className="p-8 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-zinc-400">Not found</p>
            <h1 className="mt-3 text-2xl font-bold text-zinc-900 dark:text-neutral-50">Petition unavailable</h1>
            <p className="mt-3 text-sm text-zinc-500 dark:text-neutral-400">
              This petition may be pending review, has been removed, or the link is incorrect.
            </p>
            <Link
              href="/petitions"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              Browse petitions
            </Link>
          </Card>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen pb-28 bg-zinc-50 dark:bg-neutral-950 md:pb-0">
      {petition.imageUrl && (
        <div className="relative h-56 w-full overflow-hidden bg-zinc-200 dark:bg-neutral-800 sm:h-72 md:h-80">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={petition.imageUrl.includes('unsplash.com') && !petition.imageUrl.includes('?')
              ? `${petition.imageUrl}?auto=format&fit=crop&w=1400&q=80`
              : petition.imageUrl}
            alt={petition.title}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
          {petition.category && (
            <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold capitalize text-zinc-800 backdrop-blur-sm dark:bg-neutral-900/90 dark:text-neutral-200">
              {petition.category.replace('-', ' ')}
            </span>
          )}
        </div>
      )}

      <div className="mx-auto max-w-6xl px-4 py-6 md:py-10">
        <div className="grid gap-6 md:grid-cols-[1fr_340px] md:gap-8 lg:gap-10">

          <div className="min-w-0 space-y-5">
            {checkoutResult === 'success' && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400">
                Thanks! Your payment is processing — the promotion will activate once it&apos;s confirmed.
              </div>
            )}
            {checkoutResult === 'cancelled' && (
              <div className="rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm font-medium text-zinc-700 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300">
                Checkout was cancelled — no charge was made.
              </div>
            )}
            <Card rounded="3xl" className="p-6 shadow-sm md:p-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden /> Active campaign
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                  <PenLine className="h-3.5 w-3.5" aria-hidden /> {petition.signaturesCount.toLocaleString()} signatures
                </span>
              </div>

              <h1 className="mt-4 text-2xl font-extrabold leading-snug text-zinc-900 dark:text-white sm:text-3xl md:text-4xl">
                {petition.title}
              </h1>
              <p className="mt-3 text-base leading-relaxed text-zinc-600 dark:text-neutral-400 sm:text-lg">
                {petition.summary}
              </p>

              <div className="mt-6">
                <LivePetitionStats
                  petitionId={petition.id}
                  initialCount={petition.signaturesCount}
                  initialTodayCount={petition.todaySignatures}
                  goal={petition.goal}
                />
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                {[
                  { label: 'Updates', value: String(updates.length) },
                  { label: 'Comments', value: String(comments.length) },
                ].map((s) => (
                  <div key={s.label} className="rounded-2xl bg-zinc-50 p-3 text-center dark:bg-neutral-800">
                    <p className="text-lg font-extrabold text-zinc-900 dark:text-neutral-50 sm:text-xl">{s.value}</p>
                    <p className="mt-0.5 text-[11px] font-medium uppercase tracking-wide text-zinc-400 dark:text-neutral-500">{s.label}</p>
                  </div>
                ))}
              </div>
            </Card>

            <Card rounded="3xl" className="p-6 shadow-sm md:p-8">
              <h2 className="text-xl font-extrabold text-zinc-900 dark:text-neutral-50">The issue</h2>
              <p className="mt-1 text-sm text-zinc-500 dark:text-neutral-400">
                Support this campaign to move the issue from public frustration to visible action.
              </p>
              <div className="mt-4 text-sm leading-relaxed text-zinc-700 dark:text-neutral-300 sm:text-base">
                {petition.description.split('\n').map(renderDescriptionLine)}
              </div>
            </Card>

            <PetitionGovernmentPanel
              petitionId={petition.id}
              petitionTitle={petition.title}
              signaturesCount={petition.signaturesCount}
              petitionType={petition.petitionType}
            />

            <OfficialResponseTimeline petitionId={petition.id} />

            <CommunityInsightsPanel petitionId={petition.id} />

            <PetitionEndorsements petitionId={petition.id} />

            <PetitionPromotePanel petitionId={petition.id} />

            <PetitionMilestones
              petitionId={petition.id}
              currentSignatures={petition.signaturesCount}
              goal={petition.goal}
            />

            <Card rounded="3xl" className="p-6 shadow-sm md:p-8">
              <h2 className="text-xl font-extrabold text-zinc-900 dark:text-neutral-50">Updates</h2>
              {updates.length === 0 ? (
                <div className="mt-4 rounded-2xl border border-dashed border-zinc-200 p-6 text-center dark:border-neutral-700">
                  <p className="text-sm text-zinc-400 dark:text-neutral-500">No updates yet. Check back as the campaign grows.</p>
                </div>
              ) : (
                <ul className="mt-4 space-y-4">
                  {updates.map((u) => (
                    <li key={u.id} className="rounded-2xl border border-zinc-100 bg-zinc-50 p-4 dark:border-neutral-800 dark:bg-neutral-800">
                      <div className="flex items-start justify-between gap-3">
                        <p className="font-bold text-zinc-900 dark:text-neutral-50">{u.title}</p>
                        <time className="shrink-0 text-xs text-zinc-400">{new Date(u.createdAt).toLocaleDateString('en-LR', { day: 'numeric', month: 'short', year: 'numeric' })}</time>
                      </div>
                      <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-zinc-600 dark:text-neutral-400">{u.body}</p>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <CommentForm petitionId={petition.id} initialComments={comments} />
          </div>

          <aside className="min-w-0 md:sticky md:top-20 md:self-start">
            <SignForm
              petitionId={petition.id}
              signatureCount={petition.signaturesCount}
              goal={petition.goal}
              title={petition.title}
              imageUrl={petition.imageUrl}
              impactScope={petition.impactScope}
              county={petition.county}
              district={petition.district}
              community={petition.community}
            />
          </aside>
        </div>
      </div>
    </main>
  );
}
