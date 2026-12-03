export function readPersonalization() {
  const params = new URLSearchParams(window.location.search);
  return {
    to: (params.get('to') || '').trim().slice(0, 40),
    from: (params.get('from') || '').trim().slice(0, 40),
    reason: (params.get('for') || '').trim().slice(0, 50),
  };
}

export function buildPersonalizedUrl({ to, from, reason }) {
  const url = new URL(window.location.href);
  url.search = '';
  const params = new URLSearchParams();
  if (to && to.trim()) params.set('to', to.trim());
  if (from && from.trim()) params.set('from', from.trim());
  if (reason && reason.trim()) params.set('for', reason.trim());
  const qs = params.toString();
  url.search = qs ? `?${qs}` : '';
  return url.toString();
}

export function syncUrlParams(data) {
  const nextUrl = buildPersonalizedUrl(data);
  window.history.replaceState({}, '', nextUrl);
}
