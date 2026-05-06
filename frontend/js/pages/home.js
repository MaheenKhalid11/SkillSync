import { renderFooter } from '../components.js';
import { store } from '../state.js';

export async function homePage() {
  const user = store.user;
  document.title = 'SkillSync — Connect with Professionals';

  document.getElementById('app').innerHTML = `

    <!-- Hero -->
    <section style="padding:88px 0 80px;border-bottom:1px solid var(--line-light)">
      <div class="container" style="max-width:660px">
        <div style="display:inline-flex;align-items:center;gap:7px;background:var(--muted);border:1px solid var(--line);border-radius:100px;padding:5px 13px 5px 8px;margin-bottom:24px">
          <span style="width:6px;height:6px;background:#22c55e;border-radius:50%;box-shadow:0 0 0 2px rgba(34,197,94,.2)"></span>
          <span style="font-size:12px;font-weight:500;color:var(--ink-3);letter-spacing:.2px">Open directory · Free to join</span>
        </div>
        <h1 style="font-family:'Fraunces',serif;font-weight:300;font-size:clamp(38px,6.5vw,62px);line-height:1.08;letter-spacing:-2px;color:var(--ink)">
          Find the right people.<br><em>Connect directly.</em>
        </h1>
        <p style="margin-top:20px;font-size:17px;color:var(--ink-3);line-height:1.7;max-width:480px">
          A clean directory of professionals and mentors. Browse by skill, location, or availability — then reach out via email.
        </p>
        <div style="margin-top:36px;display:flex;gap:12px;flex-wrap:wrap;align-items:center">
          <a href="/profiles" class="btn btn--primary btn--lg">
            Browse profiles
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M3 7h8M8 4l3 3-3 3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </a>
          ${user
            ? `<a href="/profile/edit" class="btn btn--secondary btn--lg">Edit my profile</a>`
            : `<a href="/register" class="btn btn--secondary btn--lg">Create a profile</a>`}
        </div>
        <p style="margin-top:16px;font-size:12px;color:var(--ink-4)">No account needed to browse · Takes 2 minutes to join</p>
      </div>
    </section>

    <!-- Features -->
    <section style="padding:64px 0;border-bottom:1px solid var(--line-light)">
      <div class="container">
        <p style="font-size:11px;font-weight:700;letter-spacing:.9px;text-transform:uppercase;color:var(--ink-4);margin-bottom:24px">How it works</p>
        <div class="feature-grid">
          ${[
            ['M8 6.5a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM1.5 13c0-3.59 2.91-6.5 6.5-6.5s6.5 2.91 6.5 6.5', 'Build your profile', 'Add your skills, location, bio, and whether you\'re open to mentoring.'],
            ['M2 8h12M8 2v12', 'Get discovered', 'Others search by skill, city, or availability to find exactly who they need.'],
            ['M12 3H3a1 1 0 00-1 1v8a1 1 0 001 1h9l3-3V4a1 1 0 00-1-1z', 'Connect directly', 'Reach out through their email. No middleman, no platform messaging.'],
            ['M8 1v6l3 3', 'Always available', 'Profiles stay live. Toggle your availability for mentoring any time.'],
          ].map(([path, title, desc]) => `
            <div class="feature-card">
              <div class="feature-card__icon">
                <svg width="17" height="17" viewBox="0 0 16 16" fill="none">
                  <path d="${path}" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </div>
              <p class="feature-card__title">${title}</p>
              <p class="feature-card__desc">${desc}</p>
            </div>`).join('')}
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section style="padding:64px 0 88px">
      <div class="container" style="max-width:780px">
        <div class="cta-strip">
          <div>
            <p class="cta-strip__title">Ready to be found?</p>
            <p class="cta-strip__sub">Set up your profile in under two minutes. Free, forever.</p>
          </div>
          <a href="${user ? '/profile/edit' : '/register'}" class="btn btn--light btn--lg">
            ${user ? 'Edit my profile' : 'Get started — free'}
          </a>
        </div>
      </div>
    </section>

    ${renderFooter()}
  `;
}
