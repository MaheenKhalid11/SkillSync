import { auth as authApi } from '../api.js';
import { store } from '../state.js';
import { navigate } from '../router.js';
import { renderError, toast } from '../components.js';

export async function registerPage() {
  if (store.user) { navigate('/profile/edit'); return; }

  document.title = 'Create account · SkillSync';

  document.getElementById('app').innerHTML = `
    <div class="auth-page">
      <div class="auth-box">

        <a href="/" style="display:inline-flex;align-items:center;gap:8px;margin-bottom:28px;text-decoration:none">
          <div class="navbar__logo-mark" style="width:26px;height:26px;border-radius:8px">
            <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
              <path d="M1 6h10M6 1v10" stroke="white" stroke-width="2.2" stroke-linecap="round"/>
            </svg>
          </div>
          <span style="font-family:'Fraunces',serif;font-weight:300;font-size:16px;color:var(--ink)">SkillSync</span>
        </a>

        <h1 class="auth-box__title">Create an account</h1>
        <p class="auth-box__sub">Join SkillSync and get discovered by the right people.</p>

        <div id="form-error" style="margin-bottom:0"></div>

        <form class="auth-box__form" id="register-form" novalidate>
          <div class="field">
            <label class="field__label" for="email">Email address <span class="req">*</span></label>
            <input class="input" type="email" id="email" name="email"
              placeholder="you@example.com" autocomplete="email" required>
          </div>

          <div class="field">
            <label class="field__label" for="password">Password <span class="req">*</span></label>
            <div style="position:relative">
              <input class="input" type="password" id="password" name="password"
                placeholder="At least 8 characters" autocomplete="new-password" required
                style="padding-right:44px">
              <button type="button" id="toggle-pw"
                style="position:absolute;right:13px;top:50%;transform:translateY(-50%);color:var(--ink-4);transition:color .15s;display:flex;align-items:center"
                onmouseover="this.style.color='var(--ink)'" onmouseout="this.style.color='var(--ink-4)'"
                aria-label="Toggle password visibility">
                <svg id="eye-icon" width="17" height="17" viewBox="0 0 17 17" fill="none">
                  <path d="M1 8.5S4 3 8.5 3s7.5 5.5 7.5 5.5S13 14 8.5 14 1 8.5 1 8.5z" stroke="currentColor" stroke-width="1.4"/>
                  <circle cx="8.5" cy="8.5" r="2" stroke="currentColor" stroke-width="1.4"/>
                </svg>
              </button>
            </div>
            <span class="field__hint">Minimum 8 characters</span>
          </div>

          <button type="submit" class="btn btn--primary btn--full" id="submit-btn" style="margin-top:4px">
            Create account
          </button>
        </form>

        <p class="auth-box__footer" style="margin-top:20px">
          Already have an account? <a href="/login">Sign in</a>
        </p>
      </div>
    </div>`;

  // Toggle password visibility
  document.getElementById('toggle-pw').addEventListener('click', () => {
    const pw = document.getElementById('password');
    pw.type = pw.type === 'password' ? 'text' : 'password';
  });

  const form      = document.getElementById('register-form');
  const errorBox  = document.getElementById('form-error');
  const submitBtn = document.getElementById('submit-btn');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorBox.innerHTML = '';

    const email    = form.email.value.trim();
    const password = form.password.value;

    if (!email || !password) {
      errorBox.innerHTML = renderError('Please fill in all fields');
      return;
    }
    if (password.length < 8) {
      errorBox.innerHTML = renderError('Password must be at least 8 characters');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.innerHTML = `
      <div class="spinner" style="width:15px;height:15px;border-width:2px;border-color:rgba(255,255,255,.3);border-top-color:#fff"></div>
      Creating account…`;

    try {
      const { user } = await authApi.register(email, password);
      store.user = user;
      toast('Account created! Set up your profile.');
      navigate('/profile/edit');
    } catch (err) {
      errorBox.innerHTML = renderError(err.message);
      submitBtn.disabled = false;
      submitBtn.textContent = 'Create account';
    }
  });
}
