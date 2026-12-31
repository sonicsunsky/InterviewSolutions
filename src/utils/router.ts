import type { Lang, NavTab } from '../types';

export interface RouteState {
  lang: Lang;
  tab: NavTab;
  questionId: string | null;
}

const VALID_TABS: Set<NavTab> = new Set(['roadmap', 'questions', 'practice', 'experiences', 'plan']);

export function getBasePath(): string {
  const raw = import.meta.env.BASE_URL || '/';
  return raw.endsWith('/') ? raw : `${raw}/`;
}

export function parseRoute(pathname: string, fallbackLang: Lang): RouteState {
  const base = getBasePath();
  let rel = pathname;
  if (base !== '/' && rel.startsWith(base)) {
    rel = rel.slice(base.length);
  } else if (base !== '/' && rel === base.slice(0, -1)) {
    rel = '';
  }
  const segments = rel.split('/').filter(Boolean);

  let lang: Lang = fallbackLang;
  if (segments[0] === 'en' || segments[0] === 'zh') {
    lang = segments.shift() as Lang;
  }

  if (segments.length === 0) {
    return { lang, tab: 'roadmap', questionId: null };
  }

  const first = segments[0] as NavTab;
  if (first === 'questions' && segments[1]) {
    return { lang, tab: 'questions', questionId: segments[1] };
  }

  if (VALID_TABS.has(first)) {
    return { lang, tab: first, questionId: null };
  }

  return { lang, tab: 'roadmap', questionId: null };
}

export function buildRouteUrl(state: RouteState): string {
  const base = getBasePath();
  const parts: string[] = [];

  if (state.lang === 'en') {
    parts.push('en');
  }

  if (state.tab === 'questions' && state.questionId) {
    parts.push('questions', state.questionId);
  } else if (state.tab !== 'roadmap') {
    parts.push(state.tab);
  }

  return parts.length > 0 ? `${base}${parts.join('/')}` : base;
}
