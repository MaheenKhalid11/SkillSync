import { profiles as profilesApi } from '../api.js';
import { store } from '../state.js';
import { renderSpinner, renderFooter, escHtml } from '../components.js';
import { navigate } from '../router.js';

export async function profileViewPage({ slug }) {
  document.getElementById('app').innerHTML = renderSpinner('Loading profile…');

  try {
    const { profile: p } = await profilesApi.get(slug);
    document.title = `${p.full_name} · SkillSync`;

    const initials = p.full_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
    const isOwner  = store.user && String(store.user.id) === String(p.user_id);

    const photoHtml = p.photo_url
      ? `<div class="profile-view__photo"><img src="${escHtml(p.photo_url)}" alt="${escHtml(p.full_name)}"></div>`
      : `<div class="profile-view__photo">${initials}</div>`;

    const skills = (p.skills || [])
      .map(s => `<span class="profile-view__skill-pill">${escHtml(s)}</span>`)
      .join('');

    document.getElementById('app').innerHTML = `
      <div class="profile-view">
        <div class="container--md">

          <!-- Back -->
          <a href="/profiles" class="back-link">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M9 2L4 7l5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            All profiles
          </a>

          <!-- Header -->
          <div class="profile-view__header">
            ${photoHtml}
            <div class="profile-view__info" style="flex:1">
              <div style="display:flex;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:4px">
                <h1 class="profile-view__name">${escHtml(p.full_name)}</h1>
                ${p.available_for_mentoring
                  ? `<span class="badge-available" style="font-size:11px;padding:4px 11px;margin-top:6px">Available for mentoring</span>`
                  : ''}
              </div>
              ${p.university ? `<p class="profile-view__org">${escHtml(p.university)}</p>` : ''}
              ${p.city ? `
                <p class="profile-view__location">
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M6 1C4.07 1 2.5 2.57 2.5 4.5c0 2.62 3.5 6.5 3.5 6.5s3.5-3.88 3.5-6.5C9.5 2.57 7.93 1 6 1zm0 4.75a1.25 1.25 0 110-2.5 1.25 1.25 0 010 2.5z" fill="currentColor"/>
                  </svg>
                  ${escHtml(p.city)}
                </p>` : ''}
            </div>
            ${isOwner ? `
              <div>
                <a href="/profile/edit" class="btn btn--secondary btn--sm">
                  <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                    <path d="M9.5 1.5l2 2L4 11H2V9L9.5 1.5z" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                  Edit profile
                </a>
              </div>` : ''}
          </div>

          <!-- Body -->
          <div class="profile-view__body">

            ${p.bio ? `
              <div>
                <p class="profile-view__section-title">About</p>
                <p class="profile-view__bio">${escHtml(p.bio).replace(/\n/g, '<br>')}</p>
              </div>` : ''}

            ${skills ? `
              <div>
                <p class="profile-view__section-title">Skills</p>
                <div class="profile-view__skills">${skills}</div>
              </div>` : ''}

            <hr class="divider">

            <div>
              <p class="profile-view__section-title">Contact</p>
              <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
                <a href="mailto:${escHtml(p.email)}" class="profile-view__contact-btn">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <rect x="1.5" y="3.5" width="13" height="9" rx="1.5" stroke="currentColor" stroke-width="1.4"/>
                    <path d="M1.5 5.5l6.5 4 6.5-4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
                  </svg>
                  ${escHtml(p.email)}
                </a>

                ${p.linkedin ? `
                  <a href="${escHtml(p.linkedin)}" target="_blank" rel="noopener noreferrer" class="profile-view__linkedin">
                    <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                      <rect x=".75" y=".75" width="13.5" height="13.5" rx="2.25" stroke="currentColor" stroke-width="1.4"/>
                      <path d="M3.75 6.25V11M3.75 3.75v.5M7 11V8.5A1.5 1.5 0 0110 8.5V11M7 7V11" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
                    </svg>
                    LinkedIn
                  </a>` : ''}
              </div>
            </div>

          </div>

        </div>
      </div>
      ${renderFooter()}`;

  } catch {
    document.getElementById('app').innerHTML = `
      <div style="min-height:60vh;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:16px;padding:40px;text-align:center">
        <div style="width:52px;height:52px;border-radius:14px;background:var(--muted-2);border:1px solid var(--line);display:flex;align-items:center;justify-content:center;color:var(--ink-4);margin-bottom:4px">
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <circle cx="11" cy="11" r="9" stroke="currentColor" stroke-width="1.5"/>
            <path d="M11 7v5M11 14.5v.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
        </div>
        <p style="font-size:16px;font-weight:500;color:var(--ink-2)">Profile not found</p>
        <p style="font-size:14px;color:var(--ink-3)">This profile may have been removed or the link is incorrect.</p>
        <a href="/profiles" class="btn btn--secondary btn--sm" style="margin-top:4px">Back to profiles</a>
      </div>
      ${renderFooter()}`;
  }
}
