/* SkillSync — Shared UI components v2 */

export function escHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderNavbar(user) {
  const authSection = user
    ? `<a href="/profile/edit" class="btn btn--secondary btn--sm">My Profile</a>
       <button id="logout-btn" class="btn btn--ghost btn--sm">Sign out</button>`
    : `<a href="/login" style="font-size:13px;font-weight:500;color:var(--ink-3);transition:color .15s"
         onmouseover="this.style.color='var(--ink)'" onmouseout="this.style.color='var(--ink-3)'">Sign in</a>
       <a href="/register" class="btn btn--primary btn--sm">Get started</a>`;

  return `
    <header class="navbar">
      <div class="container navbar__inner">
        <a href="/" class="navbar__logo">
          <div class="navbar__logo-mark">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M1 6h10M6 1v10" stroke="white" stroke-width="2.2" stroke-linecap="round"/>
            </svg>
          </div>
          <span class="navbar__logo-text">SkillSync</span>
        </a>
        <nav class="navbar__links">
          <a href="/profiles">Browse</a>
        </nav>
        <div class="navbar__actions">${authSection}</div>
      </div>
    </header>`;
}

export function renderFooter() {
  return `
    <footer style="border-top:1px solid var(--line-light);padding:32px 0;background:#fff">
      <div class="container" style="display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap">
        <a href="/" class="navbar__logo" style="gap:9px">
          <div class="navbar__logo-mark" style="width:24px;height:24px;border-radius:7px;box-shadow:none">
            <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
              <path d="M1 6h10M6 1v10" stroke="white" stroke-width="2.2" stroke-linecap="round"/>
            </svg>
          </div>
          <span class="navbar__logo-text" style="font-size:15px">SkillSync</span>
        </a>
        <p style="font-size:12px;color:var(--ink-4)">© ${new Date().getFullYear()} SkillSync · Professional connections, simplified.</p>
        <nav style="display:flex;gap:20px">
          <a href="/profiles" style="font-size:12px;color:var(--ink-4);transition:color .15s"
             onmouseover="this.style.color='var(--ink)'" onmouseout="this.style.color='var(--ink-4)'">Browse</a>
          <a href="/register" style="font-size:12px;color:var(--ink-4);transition:color .15s"
             onmouseover="this.style.color='var(--ink)'" onmouseout="this.style.color='var(--ink-4)'">Join</a>
        </nav>
      </div>
    </footer>`;
}

export function renderProfileCard(p) {
  const initials = p.full_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  const avatar   = p.photo_url
    ? `<img src="${escHtml(p.photo_url)}" alt="${escHtml(p.full_name)}">`
    : initials;

  const skills    = (p.skills || []).slice(0, 4).map(s => `<span class="skill-pill">${escHtml(s)}</span>`).join('');
  const moreSkill = (p.skills?.length || 0) > 4 ? `<span class="skill-pill skill-pill--more">+${p.skills.length - 4} more</span>` : '';
  const available = p.available_for_mentoring ? `<span class="badge-available">Available</span>` : '';

  return `
    <a href="/profiles/${escHtml(p.slug || String(p.id))}" class="profile-card">
      <div class="profile-card__head">
        <div class="profile-card__avatar">${avatar}</div>
        <div class="profile-card__meta">
          <div class="profile-card__name">${escHtml(p.full_name)}</div>
          ${p.university ? `<div class="profile-card__org">${escHtml(p.university)}</div>` : ''}
        </div>
        ${available}
      </div>
      ${p.bio ? `<p class="profile-card__bio">${escHtml(p.bio)}</p>` : ''}
      ${(skills || moreSkill) ? `<div class="profile-card__skills">${skills}${moreSkill}</div>` : ''}
      ${p.city ? `
        <div class="profile-card__footer">
          <span class="profile-card__city">
            <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
              <path d="M6 1C4.07 1 2.5 2.57 2.5 4.5c0 2.62 3.5 6.5 3.5 6.5s3.5-3.88 3.5-6.5C9.5 2.57 7.93 1 6 1zm0 4.75a1.25 1.25 0 110-2.5 1.25 1.25 0 010 2.5z" fill="currentColor"/>
            </svg>
            ${escHtml(p.city)}
          </span>
        </div>` : ''}
    </a>`;
}

export function renderSpinner(message = 'Loading…') {
  return `
    <div class="loading-center">
      <div class="spinner"></div>
      <span>${escHtml(message)}</span>
    </div>`;
}

export function renderError(msg) {
  return `
    <div class="alert alert--error">
      <svg width="15" height="15" viewBox="0 0 15 15" fill="none" style="flex-shrink:0">
        <circle cx="7.5" cy="7.5" r="6.5" stroke="currentColor" stroke-width="1.4"/>
        <path d="M7.5 4.5v3.5M7.5 10.5v.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      </svg>
      ${escHtml(msg)}
    </div>`;
}

export function toast(message, type = 'success') {
  const el = document.createElement('div');
  el.style.cssText = `
    position:fixed; bottom:28px; left:50%; transform:translateX(-50%) translateY(0);
    background:#111; color:#fff;
    padding:12px 22px; border-radius:10px;
    font-size:13px; font-weight:500; letter-spacing:-.1px;
    box-shadow:0 4px 24px rgba(0,0,0,.22), 0 1px 4px rgba(0,0,0,.12);
    z-index:9999; white-space:nowrap;
    animation:toastIn .22s cubic-bezier(.34,1.56,.64,1) forwards;
  `;
  el.textContent = message;

  if (!document.getElementById('ss-toast-style')) {
    const style = document.createElement('style');
    style.id = 'ss-toast-style';
    style.textContent = `
      @keyframes toastIn  { from { opacity:0; transform:translateX(-50%) translateY(10px); } to { opacity:1; transform:translateX(-50%) translateY(0); } }
      @keyframes toastOut { from { opacity:1; } to { opacity:0; transform:translateX(-50%) translateY(6px); } }
    `;
    document.head.appendChild(style);
  }

  document.querySelectorAll('.ss-toast').forEach(t => t.remove());
  el.classList.add('ss-toast');
  document.body.appendChild(el);

  setTimeout(() => {
    el.style.animation = 'toastOut .18s ease forwards';
    setTimeout(() => el.remove(), 200);
  }, 3000);
}

/* ── Skills tag-input widget ─────────────────────────────────── */
export function SkillsInput(container, initialSkills = []) {
  let skills = [...initialSkills];

  function render() {
    container.innerHTML = `
      <div class="skills-input-wrap" id="skills-wrap">
        ${skills.map(s => `
          <span class="skill-tag">
            ${escHtml(s)}
            <span class="skill-tag__remove" data-skill="${escHtml(s)}" title="Remove">
              <svg width="9" height="9" viewBox="0 0 9 9" fill="none">
                <path d="M1.5 1.5l6 6M7.5 1.5l-6 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
              </svg>
            </span>
          </span>`).join('')}
        <input
          type="text"
          id="skill-input"
          placeholder="${skills.length === 0 ? 'e.g. Python, React, Product Management…' : 'Add a skill…'}"
          maxlength="60"
          autocomplete="off"
        >
      </div>`;

    container.querySelectorAll('.skill-tag__remove').forEach(btn => {
      btn.addEventListener('click', () => {
        skills = skills.filter(s => s !== btn.dataset.skill);
        render();
      });
    });

    const input = container.querySelector('#skill-input');

    input.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ',') && input.value.trim()) {
        e.preventDefault();
        const val = input.value.trim().replace(/,+$/, '');
        if (val && !skills.includes(val) && skills.length < 20) {
          skills.push(val);
          render();
          container.querySelector('#skill-input')?.focus();
        }
      }
      if (e.key === 'Backspace' && !input.value && skills.length) {
        skills.pop(); render();
      }
    });

    container.querySelector('#skills-wrap').addEventListener('click', (e) => {
      if (!e.target.closest('.skill-tag')) input.focus();
    });
  }

  render();

  return {
    getSkills: () => skills,
    setSkills: (s) => { skills = [...s]; render(); },
  };
}
