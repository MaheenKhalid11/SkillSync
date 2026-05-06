/* SkillSync — Lightweight client-side router */

const routes = new Map();
let currentCleanup = null;

export function route(pattern, handler) {
  routes.set(pattern, handler);
}

function matchRoute(path) {
  for (const [pattern, handler] of routes) {
    const regexStr = '^' + pattern.replace(/:([^/]+)/g, '(?<$1>[^/]+)') + '$';
    const match = path.match(new RegExp(regexStr));
    if (match) return { handler, params: match.groups || {} };
  }
  return null;
}

export async function navigate(path, push = true) {
  if (push && location.pathname !== path) history.pushState({}, '', path);

  if (typeof currentCleanup === 'function') {
    currentCleanup();
    currentCleanup = null;
  }

  const match = matchRoute(location.pathname);
  if (match) {
    const cleanup = await match.handler(match.params);
    if (typeof cleanup === 'function') currentCleanup = cleanup;
  }
}

export function link(href) {
  return (e) => {
    e.preventDefault();
    navigate(href);
  };
}

// Intercept all same-origin link clicks
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href]');
  if (!a) return;
  const url = new URL(a.href, location.origin);
  if (url.origin !== location.origin) return;
  if (a.hasAttribute('target') || a.hasAttribute('download')) return;
  e.preventDefault();
  navigate(url.pathname);
});

window.addEventListener('popstate', () => navigate(location.pathname, false));
