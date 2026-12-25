import { RELOAD_SVG } from './icons';

export type Entry = {
  title: string;
  image: string | null;
  media_type: string;
  score: number | null;
  status: string | null;
  progress: number | null;
  max_progress: number | null;
  progressed_at: string | null;
  url: string;
};

const TYPE_LABELS: Record<string, string> = {
  tv: 'series',
  anime: 'anime',
  movie: 'movie',
  manga: 'manga',
  game: 'game',
  book: 'book',
};

const PROGRESS_UNITS: Record<string, string> = {
  manga: 'ch',
};

const STATUS_TEXT: Record<string, string> = {
  'In progress': 'text-[var(--status-current)]',
  Completed: 'text-[var(--status-completed)]',
  Planning: 'text-[var(--status-planning)]',
  Paused: 'text-[var(--status-paused)]',
  Dropped: 'text-[var(--status-dropped)]',
};

function statusLabel(entry: Entry): string | null {
  if (!entry.status) return null;
  if (entry.status === 'In progress') return entry.media_type === 'manga' ? 'reading' : 'watching';
  return entry.status.toLowerCase();
}

function formatDate(raw: string | null): string | null {
  if (!raw) return null;
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function progressText(entry: Entry): string | null {
  const progress = entry.progress ?? 0;
  if (progress <= 0 || entry.media_type === 'movie') return null;
  const maxProg = entry.max_progress;
  const unit = PROGRESS_UNITS[entry.media_type] ?? 'ep';
  return maxProg != null && maxProg > 0 ? `${progress}/${maxProg} ${unit}` : `${progress} ${unit}`;
}

function createPoster(entry: Entry): HTMLElement {
  const poster = document.createElement('div');
  poster.className = 'relative overflow-hidden rounded-sm bg-skeleton md:rounded-poster';

  if (entry.image) {
    const img = document.createElement('img');
    img.src = entry.image;
    img.alt = '';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.width = 200;
    img.height = 280;
    img.className =
      'aspect-[5/7] w-full object-cover transition-[opacity,transform] duration-300 group-hover/card:scale-[1.04] group-hover/card:opacity-90';
    poster.append(img);
  } else {
    const placeholder = document.createElement('div');
    placeholder.className = 'grid aspect-[5/7] w-full place-items-center text-caption text-faint';
    placeholder.textContent = TYPE_LABELS[entry.media_type] ?? entry.media_type;
    poster.append(placeholder);
  }

  return poster;
}

function ratingBadge(score: number): HTMLElement {
  const badge = document.createElement('span');
  badge.className =
    'inline-flex h-[21px] items-center gap-[3px] rounded-[5px] bg-rating px-[5px] text-meta leading-none font-semibold text-on-rating shadow-small';
  const star = document.createElement('span');
  star.setAttribute('aria-hidden', 'true');
  star.textContent = '★';
  const value = document.createElement('span');
  value.textContent = score % 1 === 0 ? score.toFixed(1) : score.toFixed(1);
  const srScore = document.createElement('span');
  srScore.className = 'sr-only';
  srScore.textContent = 'score ';
  badge.append(star, srScore, value);
  return badge;
}

function progressBadge(entry: Entry): HTMLElement | null {
  const text = progressText(entry);
  if (!text) return null;
  const badge = document.createElement('span');
  badge.className =
    'absolute bottom-1.5 left-1.5 rounded-[5px] bg-black/65 px-[7px] py-[3px] text-meta leading-[1.25] font-medium text-white';
  badge.textContent = text;
  return badge;
}

export function createCard(entry: Entry): HTMLLIElement {
  const li = document.createElement('li');
  li.className =
    'group/card relative min-w-0 [contain-intrinsic-size:auto_280px] [content-visibility:auto]';

  const a = document.createElement('a');
  a.className = 'block';
  a.href = entry.url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';

  const poster = createPoster(entry);

  if (entry.score != null && entry.score > 0) {
    const badge = ratingBadge(entry.score);
    badge.classList.add('absolute', 'top-1.5', 'left-1.5');
    poster.append(badge);
  }

  const progress = progressBadge(entry);
  if (progress) poster.append(progress);

  a.append(poster);
  li.append(a);

  const title = document.createElement('a');
  title.className =
    'mt-1.5 block font-display text-caption leading-[1.3] font-medium text-ink transition-colors group-hover/card:text-accent-strong md:mt-2 md:text-ui';
  title.href = entry.url;
  title.target = '_blank';
  title.rel = 'noopener noreferrer';
  const titleText = document.createElement('span');
  titleText.className = 'line-clamp-2';
  titleText.textContent = entry.title;
  title.append(titleText);
  li.append(title);

  const caption = document.createElement('p');
  caption.className = 'mt-0.5 truncate text-caption text-muted';
  const label = statusLabel(entry);
  if (label) {
    const status = document.createElement('span');
    status.className = `font-medium ${STATUS_TEXT[entry.status!] ?? ''}`;
    status.textContent = label;
    caption.append(status);
  }
  const dateStr = formatDate(entry.progressed_at);
  if (dateStr) {
    if (caption.childElementCount > 0) caption.append(document.createTextNode(' · '));
    caption.append(document.createTextNode(dateStr));
  }
  if (caption.childElementCount > 0) li.append(caption);

  return li;
}

export function showFallback(container: HTMLElement, message: string, onRetry?: () => void) {
  container.replaceChildren();
  const box = document.createElement(container.tagName === 'UL' ? 'li' : 'div');
  box.className = 'col-span-full flex w-full min-w-full flex-1 flex-col items-center gap-1.5 py-2 text-center';
  const p = document.createElement('p');
  p.className = 'text-meta text-muted';
  p.textContent = message;
  box.append(p);
  if (onRetry) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className =
      'inline-flex h-7 items-center gap-1.5 rounded-sm px-2 text-meta font-medium text-accent-strong transition-colors hover:bg-surface-hover';
    btn.innerHTML = `${RELOAD_SVG}<span>retry</span>`;
    btn.addEventListener('click', onRetry);
    box.append(btn);
  }
  container.append(box);
}

function entryTime(entry: Entry): number {
  if (!entry.progressed_at) return 0;
  const t = Date.parse(entry.progressed_at);
  return Number.isNaN(t) ? 0 : t;
}

const PLANNING_HEAD = 12;
const FRESH_WINDOW = 14 * 24 * 60 * 60 * 1000;

export function sortWatchlist(entries: Entry[]): Entry[] {
  const now = Date.now();
  const byDate = (a: Entry, b: Entry): number =>
    entryTime(b) - entryTime(a) || a.title.localeCompare(b.title);

  const active: Entry[] = [];
  const freshCompleted: Entry[] = [];
  const mid: Entry[] = [];
  const backlog: Entry[] = [];

  for (const entry of entries) {
    const status = entry.status ?? '';
    const time = entryTime(entry);

    if (status === 'In progress' || status === 'Paused') {
      active.push(entry);
    } else if (status === 'Completed') {
      if (time > 0 && now - time < FRESH_WINDOW) freshCompleted.push(entry);
      else mid.push(entry);
    } else if (status === 'Dropped') {
      mid.push(entry);
    } else {
      backlog.push(entry);
    }
  }

  active.sort(byDate);
  freshCompleted.sort(byDate);
  mid.sort(byDate);
  backlog.sort(byDate);

  return [
    ...active,
    ...freshCompleted,
    ...backlog.slice(0, PLANNING_HEAD),
    ...mid,
    ...backlog.slice(PLANNING_HEAD),
  ];
}
