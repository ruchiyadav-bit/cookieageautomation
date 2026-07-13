# Cookie Automation

A focused internal tool for generating and exporting two kinds of embeddable compliance widgets — **cookie‑consent banners** and **age‑verification gates** — with AI‑assisted copy/design, a saved page history, and simple email/password login.

**Stack:** React 18 + Tailwind CSS · Node.js + Express · MongoDB (Mongoose) · JWT auth · OpenAI (optional, with offline fallback)

> This project was trimmed down from a larger landing‑page builder. Only the Cookie Banner, Age Verification, authentication (login/signup) and Page History features remain.

---

## 1. What it does

A logged‑in user opens a dashboard and, through step‑by‑step wizards, generates:

1. **Cookie banners** — GDPR/CCPA consent banners. AI writes the copy and picks a style (icon, colors, animation); a reference screenshot can optionally be uploaded so the AI replicates its look.
2. **Age‑verification gates** — full‑page age walls, same wizard flow.

Every generated asset is saved server‑side as a **Page** and can be re‑opened, edited, previewed, and downloaded as a self‑contained HTML/ZIP bundle from **Page History**. Root path redirects to `/login`; there is no public marketing site.

---

## 2. Folder structure (after trim)

```
cookieautomation/
├── frontend/                       # React + Tailwind client
│   └── src/
│       ├── components/             # Sidebar, DashboardLayout, ProtectedRoute, Stepper, CookieBanner, AgeVerificationModal
│       ├── pages/
│       │   ├── Login.jsx / Register.jsx
│       │   ├── Dashboard.jsx / History.jsx
│       │   └── modules/CookiePage.jsx, AgeVerification.jsx
│       ├── context/AuthContext.jsx
│       └── utils/                  # api.js, templates.js, zipHelper.js
│
├── backend/                        # Express + MongoDB API
│   ├── config/                     # db.js (connect + seed login), jwt.js
│   ├── models/                     # User.js, Page.js
│   ├── controllers/                # auth, user, page, generate
│   ├── middleware/                 # auth, validate
│   ├── routes/                     # auth, user, page, generate
│   ├── services/                   # openai.service.js, image.service.js
│   └── server.js
│
├── templates/cookie / age-verification   # standalone reference HTML
├── start.bat                        # Windows: launch backend + frontend
└── README.md
```

---

## 3. Data models

**User** — `name`, `email` (unique, login id), `password` (bcrypt), `role`, `features_enabled` (`{ cookie_banner, age_gate }`).

**Page** — a saved widget: `user_id`, `type` (`cookie` | `age-verification` | `other`), `domain` (de‑dupe key with `type` + `user_id`), `html_content`. Re‑saving the same `(user, type, domain)` overwrites in place instead of duplicating.

---

## 4. Auth

`POST /api/auth/register` and `/login` return a signed JWT (`{ id, email, role }`). `GET /api/auth/me` restores the session on load. `auth.middleware` guards every resource route. On the frontend, `AuthContext` stores the JWT in `localStorage`, `utils/api.js` attaches it to every request and redirects to `/login` on a 401 (except for the login/register calls themselves).

---

## 5. API reference

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/register` | — | Register |
| POST | `/api/auth/login` | — | Login |
| GET | `/api/auth/me` | JWT | Current user |
| GET | `/api/users/me` | JWT | Own profile |
| PUT | `/api/users/me` | JWT | Update name/password |
| DELETE | `/api/users/me` | JWT | Delete account |
| GET | `/api/pages` | JWT | List own pages |
| GET | `/api/pages/:id` | JWT | Get a page |
| GET | `/api/pages/:id/download` | JWT | Download as ZIP |
| POST | `/api/pages` | JWT | Create/upsert a page |
| PUT | `/api/pages/:id` | JWT | Update a page |
| DELETE | `/api/pages/:id` | JWT | Delete a page |
| POST | `/api/generate` | JWT | AI copy/design for a cookie / age widget |
| POST | `/api/generate/landing` | JWT | Optional blog‑style landing wrapper used inside the modules |
| GET | `/health` | — | Health check |

---

## 6. Quick start

A MongoDB instance is required. On first connect the backend seeds a login account automatically.

```bash
# Backend  → http://localhost:5000
cd backend && npm install && npm run dev

# Frontend → http://localhost:3000
cd frontend && npm install && npm start
```

On Windows you can double‑click **`start.bat`** to launch both.

### Seeded login (first run, override in `backend/.env`)

| Email | Password |
|-------|----------|
| value of `SEED_ADMIN_EMAIL` (default `hello@kushalarora.in`) | `SEED_ADMIN_PASSWORD` (default `admin123`) |
| `vishal@launchigo.in` | `SEED_USER_PASSWORD` (default `vishal123`) |

### Environment (`backend/.env`)

Only `MONGODB_URI` is required. `OPENAI_API_KEY` enables real AI copy (offline fallback otherwise); `PEXELS_API_KEY` enables real stock images for the optional landing wrapper.

---

## License

MIT
