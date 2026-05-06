import { profiles as profilesApi } from '../api.js';
import { store } from '../state.js';
import { navigate } from '../router.js';
import { renderError, toast, SkillsInput, escHtml, renderFooter } from '../components.js';

export async function profileEditPage() {
  if (!store.user) { navigate('/login'); return; }

  document.title = 'Edit Profile · SkillSync';
  const isNew = !store.user.has_profile;

  document.getElementById('app').innerHTML = `
    <div class="edit-page">
      <div class="container--sm">

        <div style="margin-bottom:24px">
          <a href="/profiles" class="back-link">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M9 2L4 7l5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            Browse profiles
          </a>
          <h1 style="font-family:'Fraunces',serif;font-weight:300;font-size:30px;letter-spacing:-.6px;color:var(--ink)">
            ${isNew ? 'Set up your profile' : 'Edit your profile'}
          </h1>
          <p style="font-size:14px;color:var(--ink-3);margin-top:5px">
            ${isNew ? 'Create your public profile to get discovered.' : 'Your changes are visible publicly.'}
          </p>
        </div>

        <div id="page-error" style="margin-bottom:16px"></div>

        <div class="edit-card">

          <div class="edit-card__header">
            <p style="font-size:13px;font-weight:500;color:var(--ink-2)">
              ${isNew ? 'New profile' : 'Profile settings'}
            </p>
            <p style="font-size:12px;color:var(--ink-4);margin-top:2px">Fields marked <span style="color:var(--ink-3)">*</span> are required</p>
          </div>

          <form id="profile-form" novalidate>
            <div class="edit-card__body">

              <!-- Photo -->
              <div class="edit-card__section">
                <p class="edit-card__section-title">Profile photo</p>
                <div class="photo-upload">
                  <div class="photo-upload__preview" id="photo-preview">
                    <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
                      <circle cx="13" cy="9" r="5" stroke="currentColor" stroke-width="1.5"/>
                      <path d="M4 22c0-5 4-8.5 9-8.5s9 3.5 9 8.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                    </svg>
                  </div>
                  <div>
                    <label class="btn btn--secondary btn--sm" style="cursor:pointer;margin-bottom:7px">
                      <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                        <path d="M6.5 1v8M3 4.5l3.5-3.5 3.5 3.5M1.5 10.5h10" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
                      </svg>
                      Upload photo
                      <input type="file" id="photo-input" accept="image/jpeg,image/png,image/webp" style="display:none">
                    </label>
                    <p class="field__hint">JPG, PNG or WebP · max 2 MB</p>
                  </div>
                </div>
              </div>

              <!-- Basic info -->
              <div class="edit-card__section">
                <p class="edit-card__section-title">Basic information</p>
                <div class="form-grid-2">
                  <div class="field">
                    <label class="field__label" for="full_name">Full name <span class="req">*</span></label>
                    <input class="input" type="text" id="full_name" placeholder="Jane Smith" maxlength="100" autocomplete="name">
                  </div>
                  <div class="field">
                    <label class="field__label" for="contact_email">Contact email <span class="req">*</span></label>
                    <input class="input" type="email" id="contact_email" placeholder="jane@example.com" autocomplete="email">
                    <span class="field__hint">Shown publicly on your profile</span>
                  </div>
                </div>
                <div class="form-grid-2">
                  <div class="field">
                    <label class="field__label" for="university">University / Organization</label>
                    <input class="input" type="text" id="university" placeholder="MIT, Google, Freelance…" maxlength="150">
                  </div>
                  <div class="field">
                    <label class="field__label" for="city">City / Location</label>
                    <input class="input" type="text" id="city" placeholder="Karachi, London, Remote…" maxlength="100">
                  </div>
                </div>
              </div>

              <!-- Skills -->
              <div class="edit-card__section">
                <p class="edit-card__section-title">Skills</p>
                <div class="field">
                  <div id="skills-container"></div>
                  <span class="field__hint">Press <kbd style="font-size:11px;background:var(--muted);border:1px solid var(--line);border-radius:4px;padding:1px 5px">Enter</kbd> or comma after each skill · max 20</span>
                </div>
              </div>

              <!-- Bio -->
              <div class="edit-card__section">
                <p class="edit-card__section-title">About</p>
                <div class="field">
                  <label class="field__label" for="bio">Bio</label>
                  <textarea class="textarea" id="bio" maxlength="600" rows="4"
                    placeholder="A short description — your background, what you're working on, and what you're open to…"></textarea>
                  <span class="field__hint"><span id="bio-count">0</span> / 600 characters</span>
                </div>
              </div>

              <!-- LinkedIn -->
              <div class="edit-card__section">
                <p class="edit-card__section-title">Links</p>
                <div class="field">
                  <label class="field__label" for="linkedin">LinkedIn URL</label>
                  <div style="position:relative">
                    <span style="position:absolute;left:13px;top:50%;transform:translateY(-50%);color:var(--ink-4)">
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                        <rect x=".75" y=".75" width="12.5" height="12.5" rx="2" stroke="currentColor" stroke-width="1.3"/>
                        <path d="M3.5 5.5V10M3.5 3.5v.4M6 10V7.75A1.75 1.75 0 019.5 7.75V10M6 6.5V10" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
                      </svg>
                    </span>
                    <input class="input" type="url" id="linkedin"
                      placeholder="https://linkedin.com/in/yourname"
                      style="padding-left:38px">
                  </div>
                </div>
              </div>

              <!-- Mentoring toggle -->
              <div class="edit-card__section" style="border-bottom:none;padding-bottom:0">
                <p class="edit-card__section-title">Availability</p>
                <div class="mentoring-block">
                  <div class="mentoring-block__text">
                    <p>Available for mentoring / sessions</p>
                    <p>Shows a green "Available" badge on your profile card</p>
                  </div>
                  <label class="toggle">
                    <input type="checkbox" id="available_for_mentoring">
                    <span class="toggle__slider"></span>
                  </label>
                </div>
              </div>

            </div>

            <div class="edit-card__footer">
              <a href="/profiles" class="btn btn--ghost btn--sm">Cancel</a>
              <button type="submit" class="btn btn--primary" id="submit-btn" style="min-width:120px">
                ${isNew ? 'Create profile' : 'Save changes'}
              </button>
            </div>
          </form>

        </div>
      </div>
    </div>
    ${renderFooter()}`;

  // ── Skills widget ──────────────────────────────────────────
  const skillsWidget = SkillsInput(document.getElementById('skills-container'));

  // ── Bio counter ────────────────────────────────────────────
  const bioEl = document.getElementById('bio');
  bioEl.addEventListener('input', () => {
    document.getElementById('bio-count').textContent = bioEl.value.length;
  });

  // ── Photo preview ──────────────────────────────────────────
  let photoDataUrl = null;
  document.getElementById('photo-input').addEventListener('change', function () {
    const file = this.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast('Image must be under 2 MB', 'error'); return; }
    const reader = new FileReader();
    reader.onload = (e) => {
      photoDataUrl = e.target.result;
      document.getElementById('photo-preview').innerHTML =
        `<img src="${photoDataUrl}" alt="Preview">`;
    };
    reader.readAsDataURL(file);
  });

  // ── Load existing profile ──────────────────────────────────
  let existingProfile = null;
  if (!isNew) {
    try {
      const { profile } = await profilesApi.me();
      existingProfile = profile;
      document.getElementById('full_name').value      = profile.full_name || '';
      document.getElementById('contact_email').value  = profile.email || '';
      document.getElementById('university').value     = profile.university || '';
      document.getElementById('city').value           = profile.city || '';
      document.getElementById('bio').value            = profile.bio || '';
      document.getElementById('bio-count').textContent = (profile.bio || '').length;
      document.getElementById('linkedin').value       = profile.linkedin || '';
      document.getElementById('available_for_mentoring').checked = Boolean(profile.available_for_mentoring);
      skillsWidget.setSkills(profile.skills || []);
      if (profile.photo_url) {
        document.getElementById('photo-preview').innerHTML =
          `<img src="${escHtml(profile.photo_url)}" alt="Photo">`;
      }
    } catch { /* fresh form if profile fetch fails */ }
  }

  // ── Submit ─────────────────────────────────────────────────
  const form      = document.getElementById('profile-form');
  const errorBox  = document.getElementById('page-error');
  const submitBtn = document.getElementById('submit-btn');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorBox.innerHTML = '';

    const full_name = document.getElementById('full_name').value.trim();
    const email     = document.getElementById('contact_email').value.trim();

    if (!full_name || !email) {
      errorBox.innerHTML = renderError('Full name and contact email are required');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const origText     = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `
      <div class="spinner" style="width:14px;height:14px;border-width:2px;border-color:rgba(255,255,255,.3);border-top-color:#fff"></div>
      Saving…`;

    try {
      // Upload photo if changed
      let photo_url = existingProfile?.photo_url || null;
      if (photoDataUrl) {
        try {
          const up = await fetch('/api/upload', {
            method: 'POST', credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ image: photoDataUrl }),
          });
          if (up.ok) photo_url = (await up.json()).url;
        } catch { /* skip photo upload on error */ }
      }

      const payload = {
        full_name,
        email,
        university:              document.getElementById('university').value.trim() || null,
        city:                    document.getElementById('city').value.trim() || null,
        bio:                     document.getElementById('bio').value.trim() || null,
        linkedin:                document.getElementById('linkedin').value.trim() || null,
        available_for_mentoring: document.getElementById('available_for_mentoring').checked,
        skills:                  skillsWidget.getSkills(),
        photo_url,
      };

      if (existingProfile) {
        await profilesApi.update(existingProfile.id, payload);
        toast('Profile saved!');
      } else {
        await profilesApi.create(payload);
        store.user = { ...store.user, has_profile: true };
        toast('Profile created!');
      }

      navigate('/profiles');
    } catch (err) {
      errorBox.innerHTML = renderError(err.message);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      submitBtn.disabled = false;
      submitBtn.textContent = origText;
    }
  });
}
