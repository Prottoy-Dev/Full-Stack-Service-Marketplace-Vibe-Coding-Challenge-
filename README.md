# ServiceHub — Full-Stack Service Marketplace

A multi-vendor service marketplace (inspired by Sheba.xyz) with three
distinct roles — Admin, Vendor, End-User — a searchable catalog, and a
sandboxed checkout flow. Runs entirely locally, no external accounts
required.

## Why no Supabase / Vercel / real Stripe account

The brief explicitly allows "setup scripts... to launch and navigate the
app locally" and explicitly asks for a **mock** payment gateway "operating
inside a sandbox/test environment" — not a live, third-party-integrated
one. Given a tight submission deadline, every new external account is a
place a demo can break on someone else's outage or a slow email
verification. So this was deliberately built with **zero external
dependencies**: the backend is self-contained (Node's built-in SQLite, no
native compilation, no cloud database), and the payment gateway is a
self-built sandbox simulator that follows the same test-card convention
real payment processors use (see Architecture below). Everything runs with
two `npm install` + `npm run dev` commands.

## Folder structure

```
marketplace/
├── backend/
│   ├── src/
│   │   ├── server.js         Express app entry point
│   │   ├── db.js              SQLite schema + demo data seeding
│   │   ├── auth.js            Password hashing + JWT signing
│   │   ├── middleware.js     RBAC middleware (requireAuth, requireRole)
│   │   ├── payment.js         Mock sandbox payment gateway
│   │   └── routes/
│   │       ├── auth.js
│   │       ├── services.js
│   │       ├── orders.js
│   │       └── admin.js
│   └── package.json
└── frontend/
    ├── src/
    │   ├── App.jsx             Route definitions
    │   ├── api.js               Fetch wrapper with auth header injection
    │   ├── context/AuthContext.jsx   Global auth state
    │   ├── components/
    │   │   ├── ProtectedRoute.jsx   Client-side route guard
    │   │   └── Navbar.jsx
    │   └── pages/
    │       ├── Login.jsx, Register.jsx
    │       ├── Catalog.jsx        Public searchable catalog
    │       ├── Checkout.jsx        Mock payment flow
    │       ├── CustomerOrders.jsx
    │       ├── VendorDashboard.jsx
    │       └── AdminDashboard.jsx
    └── package.json
```

## Setup — run locally

**Requirement:** Node.js **22.5+** (uses Node's built-in `node:sqlite` module — no native compilation step, which is a deliberate choice for a clean install under deadline pressure).

```bash
# Terminal 1 — backend (http://localhost:4000)
cd backend
npm install
npm run dev

# Terminal 2 — frontend (http://localhost:5173)
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**. Demo accounts are seeded automatically on
first run (printed in the backend terminal, and shown on the login page):

| Role | Email | Password |
|---|---|---|
| Admin | admin@marketplace.test | admin123 |
| Vendor | vendor@marketplace.test | vendor123 |
| End-user | customer@marketplace.test | customer123 |

**Test card numbers for the sandbox checkout** (shown in the UI too):
- `4242 4242 4242 4242` → approved
- `4000 0000 0000 0002` → declined
- `4000 0000 0000 9995` → insufficient funds
- Any other number → defaults to approved

## Entity-relationship diagram

```mermaid
erDiagram
  USERS ||--o{ SERVICES : "lists (as vendor)"
  USERS ||--o{ ORDERS : "places (as end_user)"
  USERS ||--o{ ORDERS : "fulfills (as vendor)"
  SERVICES ||--o{ ORDERS : "booked as"

  USERS {
    int id PK
    string name
    string email
    string password_hash
    string role
    datetime created_at
  }
  SERVICES {
    int id PK
    int vendor_id FK
    string title
    string description
    string category
    real price
    datetime created_at
  }
  ORDERS {
    int id PK
    int end_user_id FK
    int service_id FK
    int vendor_id FK
    real amount
    string status
    string payment_ref
    datetime created_at
  }
```

**Design note:** there's a single `users` table with a `role` column
(`admin` / `vendor` / `end_user`), rather than separate `vendors` and
`customers` tables. Both roles in `orders` (`end_user_id`, `vendor_id`)
reference the same `users` table — a vendor and an end-user aren't
different entities, just different roles the same account type can hold.
This avoids duplicating auth logic across multiple user tables.

## Must Explain

### 1. The "vibe coding" engineering workflow

This project — and all three other assessments in this submission — were
built in close collaboration with Claude (Anthropic's AI assistant),
working through each piece interactively rather than generating the whole
app in one shot.

**Prompting structure that worked well:** breaking the system into small,
independently testable units (auth → RBAC middleware → one route group at
a time → frontend pages) and verifying each piece end-to-end before moving
to the next, rather than generating the entire stack and debugging
everything at once. For this specific project, the highest-leverage
prompt-level decision was explicitly ruling out external dependencies
(Supabase, Vercel, real Stripe) up front given the time constraint — this
shaped every subsequent architectural choice and avoided a category of
failure (account signup friction, network flakiness, billing surprises)
entirely.

**Where AI tooling succeeded:** generating consistent, idiomatic
boilerplate quickly across both the Express backend and React frontend —
the RBAC middleware, the CRUD routes, and the route-protection component
all follow the same pattern without manual repetition. It also caught and
fixed a real environment issue mid-build: an initial dependency choice
(`better-sqlite3`) failed to install due to a native-compilation
requirement, and was swapped for Node's built-in `node:sqlite` module
specifically to remove that fragility — a deliberate trade-off, not a
default.

**Where it required correction (real examples from this submission, not
hypothetical):** across the other three assessments in this same
submission, AI-generated code needed several rounds of manual debugging
against real, observed errors — an invalid n8n API call (`$http.request`
isn't a real method; the correct call is `this.helpers.httpRequest`), a
deprecated LLM model name returning 429 errors, a token-budget bug where
Gemini 2.5 Flash's internal "thinking" mode silently consumed the entire
output budget, and a Cloudinary text-encoding bug where literal spaces
were incorrectly converted to underscores. None of these were caught
before being tested in a real environment — they were found by running the
code and reading the actual error message, then verifying the fix against
current documentation rather than assuming. This pattern (write → run for
real → read the actual error → verify the fix against a source → re-test)
was the consistent failure-recovery loop throughout, including for this
project, where the `better-sqlite3` install failure was caught the same
way before it ever reached a "final" version.

### 2. Database schema (ERD)

See the diagram above. Three tables: `users` (role-based, covering all
three roles in one table), `services` (vendor-owned listings), and
`orders` (the join between an end-user, a service, and that service's
vendor, plus the sandbox payment outcome). Both `end_user_id` and
`vendor_id` on `orders` are foreign keys into the same `users` table —
this is what lets one query power "my orders" for an end-user and a
different query power "jobs received" for a vendor, off the same
underlying data, without needing separate booking tables per role.

### 3. State management and route protection

**Backend (the real security boundary):** every protected route runs
through two Express middleware functions in sequence — `requireAuth`
(verifies the JWT, attaches the decoded user to the request) and
`requireRole(...)` (checks the user's role against an allow-list for that
specific route). This was directly tested: an end-user token hitting a
vendor-only route returns `403`, a request with no token returns `401`,
and a vendor token hitting the admin-only `/api/admin/overview` route also
returns `403`. Public registration is restricted to `vendor` / `end_user`
roles at the API level — `admin` accounts can only be seeded server-side —
specifically to prevent anyone granting themselves admin through the
public registration endpoint, which would otherwise be a real
privilege-escalation vulnerability, not just a missing demo feature.

**Frontend state management:** a single `AuthContext` (React Context +
`useState`) holds the current user and JWT, with the token persisted in
`localStorage` so a page refresh doesn't log the user out. On mount, the
stored token is re-validated against `GET /api/auth/me` rather than
trusted blindly — if it's expired or invalid, the user is logged out
client-side automatically.

**Frontend route protection:** a `<ProtectedRoute roles={[...]}>` wrapper
component checks both authentication (is there a logged-in user?) and
authorization (does their role match what this route allows?) before
rendering its children, redirecting to `/login` or `/` otherwise. This is
explicitly documented in the component itself as a **UX convenience, not
the real security boundary** — even if someone bypassed it entirely (e.g.
by editing client-side state in devtools), every API call would still be
independently rejected by the backend's own `requireAuth`/`requireRole`
middleware. The frontend guard exists so legitimate users get a clean
redirect instead of a broken page full of failed API calls; it is not
what makes the system secure.

