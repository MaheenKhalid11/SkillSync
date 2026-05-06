# SkillSync

A clean professional directory platform. Users create profiles with skills, location, and availability. Others search and connect directly via email.

**Stack:** Python · Flask · Microsoft SQL Server · Pure HTML/CSS/JS (ES Modules)

---

## Project structure

```
skillsync-flask/
├── sql/
│   ├── 01_schema.sql       ← Run first — creates all tables
│   ├── 02_seed.sql         ← Sample data for development
│   └── 03_views.sql        ← SQL views used by queries
├── backend/
│   ├── config.py           ← App config (reads .env)
│   ├── db.py               ← SQLAlchemy init
│   ├── auth_utils.py       ← JWT helpers + login_required decorator
│   ├── models/
│   │   ├── user.py
│   │   ├── profile.py
│   │   └── skill.py
│   └── routes/
│       ├── auth.py         ← /api/auth/*
│       ├── profiles.py     ← /api/profiles/*
│       └── skills.py       ← /api/skills
├── frontend/
│   ├── index.html          ← SPA shell
│   ├── css/main.css        ← Full design system
│   ├── js/
│   │   ├── main.js         ← App entry point + router init
│   │   ├── router.js       ← Lightweight client-side router
│   │   ├── state.js        ← Auth state store
│   │   ├── api.js          ← All API calls
│   │   ├── components.js   ← Shared UI helpers
│   │   └── pages/
│   │       ├── home.js
│   │       ├── register.js
│   │       ├── login.js
│   │       ├── profiles.js
│   │       ├── profileView.js
│   │       └── profileEdit.js
│   └── assets/
│       └── favicon.svg
├── app.py                  ← Flask app factory + entry point
├── requirements.txt
├── .env.example
└── README.md
```

---

## Local setup

### Prerequisites

- Python 3.11+
- Microsoft SQL Server (local or Docker)
- ODBC Driver 18 for SQL Server → https://learn.microsoft.com/en-us/sql/connect/odbc/download-odbc-driver-for-sql-server

### 1. Clone and create virtual environment

```bash
git clone <your-repo>
cd skillsync-flask

python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env`:

```
SECRET_KEY=<random 40+ char string>
JWT_SECRET=<another random 40+ char string>
DATABASE_URL=mssql+pyodbc://sa:YourPassword@localhost/skillsync?driver=ODBC+Driver+18+for+SQL+Server
```

### 3. Run the SQL scripts

Open SQL Server Management Studio (SSMS) or `sqlcmd` and run in order:

```bash
# Using sqlcmd:
sqlcmd -S localhost -U sa -P YourPassword -i sql/01_schema.sql
sqlcmd -S localhost -U sa -P YourPassword -i sql/03_views.sql
sqlcmd -S localhost -U sa -P YourPassword -i sql/02_seed.sql   # optional dev data
```

### 4. Start Flask

```bash
python app.py
```

Visit: http://localhost:5000

---

## API reference

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /api/auth/register | — | Create account |
| POST | /api/auth/login | — | Login |
| POST | /api/auth/logout | — | Logout |
| GET | /api/auth/me | ✓ | Current user |
| GET | /api/profiles | — | List / search profiles |
| POST | /api/profiles | ✓ | Create profile |
| GET | /api/profiles/me | ✓ | Your profile |
| GET | /api/profiles/:slug | — | Single profile |
| PUT | /api/profiles/:id | ✓ | Update profile |
| DELETE | /api/profiles/:id | ✓ | Delete profile |
| GET | /api/skills | — | All skills + usage counts |

### Profile list query params

| Param | Example | Description |
|-------|---------|-------------|
| search | `?search=ml` | Full-text search |
| skill | `?skill=Python` | Filter by skill name |
| city | `?city=Karachi` | Filter by city |
| mentoring | `?mentoring=true` | Only available mentors |
| page | `?page=2` | Pagination |
| limit | `?limit=12` | Per page (max 50) |

---

## Deployment

### Option A — Azure (recommended for MSSQL)

**Database: Azure SQL**

1. Create an Azure SQL Database (Basic tier is fine for MVP)
2. Set firewall to allow your app's IP
3. Connection string format:
   ```
   mssql+pyodbc://adminuser:Password@yourserver.database.windows.net/skillsync?driver=ODBC+Driver+18+for+SQL+Server&Encrypt=yes
   ```
4. Run `01_schema.sql` and `03_views.sql` via Azure Query Editor or SSMS

**App: Azure App Service**

```bash
# Install Azure CLI then:
az login
az group create --name skillsync-rg --location eastus
az appservice plan create --name skillsync-plan --resource-group skillsync-rg --sku B1 --is-linux
az webapp create --name skillsync-app --resource-group skillsync-rg --plan skillsync-plan --runtime "PYTHON:3.11"

# Set environment variables
az webapp config appsettings set --name skillsync-app --resource-group skillsync-rg --settings \
  SECRET_KEY="..." \
  JWT_SECRET="..." \
  DATABASE_URL="mssql+pyodbc://..." \
  FLASK_ENV="production"

# Deploy
az webapp up --name skillsync-app
```

Add a `startup.txt` or configure the startup command:
```
gunicorn app:create_app() --bind 0.0.0.0:8000
```

### Option B — Railway or Render (easier, no MSSQL native)

If you switch to PostgreSQL later, Railway and Render both offer managed Postgres and one-click deploys. The only change needed is the `DATABASE_URL` — SQLAlchemy handles the rest.

### Option C — Self-hosted VPS (DigitalOcean, Linode)

```bash
# On the server:
git pull
python -m venv venv && pip install -r requirements.txt
gunicorn "app:create_app()" --workers 2 --bind 127.0.0.1:5000 --daemon

# Nginx config (proxy to gunicorn):
# location / { proxy_pass http://127.0.0.1:5000; }
```

---

## Common issues and fixes

**`pyodbc.Error: ('01000', "...")`**
→ ODBC Driver not installed. Download from Microsoft: https://learn.microsoft.com/en-us/sql/connect/odbc/download-odbc-driver-for-sql-server

**`Login failed for user 'sa'`**
→ SQL Server Mixed Mode auth not enabled. In SSMS: right-click server → Properties → Security → SQL Server and Windows Authentication

**`Cannot open database "skillsync"`**
→ Run `01_schema.sql` first to create the database.

**`TrustServerCertificate` SSL error in production**
→ For Azure SQL, add `&Encrypt=yes&TrustServerCertificate=no` to your connection string.

**CORS errors in browser**
→ `CORS_ORIGINS` in `.env` must match exactly where the frontend is served from. Since Flask serves both, this should only be an issue if you split them.

**ES Module errors (`type="module" not supported`)**
→ You need a modern browser (Chrome 80+, Firefox 75+, Edge 80+). Modules also require serving over HTTP — not via `file://`. Always run Flask.

**Profile photo upload failing**
→ Cloudinary env vars not set. Either set them or the photo upload step is silently skipped — the profile saves without a photo.

---

## Scaling notes

- Add an `ix_profiles_full_name_bio` Full-Text index on SQL Server for better search at scale (uncomment the block in `01_schema.sql`)
- Photo uploads: the current endpoint accepts base64 and forwards to Cloudinary. At scale, generate signed upload URLs and let the browser upload directly to Cloudinary
- Rate limiting: add `flask-limiter` to the auth routes
- Admin panel: add a simple `/admin` route protected by an `is_admin` column on `users`
