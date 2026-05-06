import { profiles as profilesApi, skillsApi } from '../api.js';
import { renderProfileCard, renderSpinner, renderFooter, renderError, escHtml } from '../components.js';

let state = {
  search: '', skill: '', city: '', mentoring: false,
  page: 1, totalPages: 1, total: 0,
};

export async function profilesPage() {
  document.title = 'Browse Profiles · SkillSync';

  const params = new URLSearchParams(location.search);
  state.search   = params.get('search') || '';
  state.skill    = params.get('skill') || '';
  state.city     = params.get('city') || '';
  state.mentoring = params.get('mentoring') === 'true';
  state.page     = parseInt(params.get('page') || '1', 10);

  document.getElementById('app').innerHTML = `
    <div style="min-height:calc(100vh - 62px);background:#fff">

      <!-- Page header -->
      <div style="border-bottom:1px solid var(--line-light);background:#fff;padding:44px 0 0">
        <div class="container">
          <p style="font-size:11px;font-weight:700;letter-spacing:.9px;text-transform:uppercase;color:var(--ink-4);margin-bottom:10px">Directory</p>
          <h1 style="font-family:'Fraunces',serif;font-weight:300;font-size:clamp(28px,4.5vw,44px);letter-spacing:-1px;color:var(--ink)">
            Browse Profiles
          </h1>

          <!-- Search bar -->
          <div class="search-bar" style="margin-top:24px">
            <div class="search-bar__input-wrap">
              <span class="search-bar__icon">
                <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                  <circle cx="6.5" cy="6.5" r="5.25" stroke="currentColor" stroke-width="1.5"/>
                  <path d="M10.5 10.5l3.2 3.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
              </span>
              <input class="input" id="search-input" type="text"
                placeholder="Search name, skill, keyword…"
                value="${escHtml(state.search)}"
                autocomplete="off">
            </div>

            <select class="input" id="skill-select" style="max-width:190px;cursor:pointer">
              <option value="">All skills</option>
            </select>

            <input class="input" id="city-input" type="text"
              placeholder="City…"
              value="${escHtml(state.city)}"
              style="max-width:155px"
              autocomplete="off">

            <label style="display:inline-flex;align-items:center;gap:8px;font-size:13px;font-weight:500;color:var(--ink-2);cursor:pointer;user-select:none;padding:0 2px;white-space:nowrap">
              <input type="checkbox" id="mentoring-check" ${state.mentoring ? 'checked' : ''}
                style="width:15px;height:15px;cursor:pointer;accent-color:var(--ink)">
              Mentors only
            </label>
          </div>
        </div>
      </div>

      <!-- Results -->
      <div class="container" style="padding-top:28px;padding-bottom:88px">
        <div id="results-header" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:22px;min-height:28px"></div>
        <div id="profiles-grid"></div>
        <div id="pagination"></div>
      </div>

    </div>
    ${renderFooter()}`;

  // Populate skills dropdown
  try {
    const { skills } = await skillsApi.list();
    const select = document.getElementById('skill-select');
    skills.filter(s => s.count > 0).forEach(({ name, count }) => {
      const opt = document.createElement('option');
      opt.value = name;
      opt.textContent = `${name} (${count})`;
      if (name === state.skill) opt.selected = true;
      select.appendChild(opt);
    });
  } catch { /* skip — non-fatal */ }

  await loadProfiles();

  // Wire up filters with debounce
  let timer;
  function onFilterChange() {
    clearTimeout(timer);
    timer = setTimeout(() => {
      state.search   = document.getElementById('search-input').value.trim();
      state.skill    = document.getElementById('skill-select').value;
      state.city     = document.getElementById('city-input').value.trim();
      state.mentoring = document.getElementById('mentoring-check').checked;
      state.page     = 1;
      loadProfiles();
    }, 280);
  }

  document.getElementById('search-input').addEventListener('input', onFilterChange);
  document.getElementById('skill-select').addEventListener('change', onFilterChange);
  document.getElementById('city-input').addEventListener('input', onFilterChange);
  document.getElementById('mentoring-check').addEventListener('change', onFilterChange);
}

async function loadProfiles() {
  const grid   = document.getElementById('profiles-grid');
  const header = document.getElementById('results-header');
  const pager  = document.getElementById('pagination');

  grid.innerHTML   = renderSpinner('Loading profiles…');
  header.innerHTML = '';
  pager.innerHTML  = '';

  try {
    const { profiles, pagination } = await profilesApi.list({
      search:    state.search   || undefined,
      skill:     state.skill    || undefined,
      city:      state.city     || undefined,
      mentoring: state.mentoring || undefined,
      page:      state.page,
      limit:     12,
    });

    state.totalPages = pagination.total_pages;
    state.total      = pagination.total;

    const filtersOn = state.search || state.skill || state.city || state.mentoring;

    header.innerHTML = `
      <p style="font-size:13px;color:var(--ink-3)">
        <strong style="color:var(--ink-2);font-weight:600">${pagination.total}</strong>
        profile${pagination.total !== 1 ? 's' : ''}${filtersOn ? ' found' : ''}
      </p>
      ${filtersOn
        ? `<button id="clear-btn" class="btn btn--ghost btn--sm" style="font-size:12px">
             <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
               <path d="M2 2l8 8M10 2L2 10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
             </svg>
             Clear filters
           </button>`
        : ''}`;

    document.getElementById('clear-btn')?.addEventListener('click', () => {
      state = { ...state, search: '', skill: '', city: '', mentoring: false, page: 1 };
      document.getElementById('search-input').value      = '';
      document.getElementById('skill-select').value      = '';
      document.getElementById('city-input').value        = '';
      document.getElementById('mentoring-check').checked = false;
      loadProfiles();
    });

    if (profiles.length === 0) {
      grid.innerHTML = `
        <div class="empty-state">
          <div class="empty-state__icon">
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
              <circle cx="10" cy="10" r="7.5" stroke="currentColor" stroke-width="1.5"/>
              <path d="M16.5 16.5l4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
          </div>
          <h3>No profiles found</h3>
          <p>Try different keywords or clear your filters to see everyone.</p>
          ${filtersOn ? `<button class="btn btn--secondary btn--sm" onclick="document.getElementById('clear-btn').click()">Clear filters</button>` : ''}
        </div>`;
    } else {
      grid.innerHTML = `<div class="profiles-grid">${profiles.map(renderProfileCard).join('')}</div>`;
    }

    if (state.totalPages > 1) {
      pager.innerHTML = `
        <div class="pagination">
          <button class="pagination__btn" id="prev-btn" ${state.page <= 1 ? 'disabled' : ''}>
            ← Previous
          </button>
          <span class="pagination__info">Page ${state.page} of ${state.totalPages}</span>
          <button class="pagination__btn" id="next-btn" ${state.page >= state.totalPages ? 'disabled' : ''}>
            Next →
          </button>
        </div>`;

      document.getElementById('prev-btn')?.addEventListener('click', () => {
        state.page--; loadProfiles(); window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      document.getElementById('next-btn')?.addEventListener('click', () => {
        state.page++; loadProfiles(); window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

  } catch {
    grid.innerHTML = `<div style="padding:40px 0">${renderError('Failed to load profiles. Please try again.')}</div>`;
  }
}
