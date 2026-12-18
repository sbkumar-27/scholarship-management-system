# Akatsuki Scholarship Portal

Students often miss scholarships because information is scattered and eligibility rules are hard to read. Akatsuki checks each student's eligibility against every scholarship, explains why they do or don't qualify, ranks the scholarships by how likely they are to be accepted, and tracks every application from submission to approval.

## Features

**For students**
- Registration with a guided onboarding: personal, education and family details, document upload (PDF, JPG, PNG) and existing external scholarships
- AI document check: income certificate and marksheet are read with Gemini and compared against the details the student entered. Mismatches are flagged for the admin; the AI never rejects anyone on its own
- Eligible and All scholarship lists, with a clear reason for every criterion (e.g. "Family income ₹4,20,000 is above the limit of ₹3,00,000")
- Acceptance chance (High / Medium / Low) and estimated rank for each scholarship
- One-click apply with a tracking ID (e.g. `PAT-2026-00042`)
- Status tracking with a full timeline, and notifications for every change
- Profile editing; changing details that affect eligibility sends verified applications back for re-verification

**For admins**
- Dashboard of pending verifications, AI-flagged students and applications awaiting a decision
- Add, edit and remove scholarships with eligibility criteria, slots and required documents
- Applicants ranked by priority for each scholarship
- Student verification with uploaded documents and AI check results side by side
- Verify applications any time; approve or reject only after the deadline, with a required remark
- Admin registration protected by an invite code

## How ranking works

**Student priority** (used to rank applicants for the admin):

```
priority = 60% × marks (CGPA out of 10) + 40% × financial need (lower family income = higher score)
```

Students whose verified external scholarships already cover the amount are placed last.

**Acceptance chance** (shown to the student): the student's estimated rank among current applicants is compared with the number of slots.

| Estimated rank | Chance |
|---|---|
| Within the slots | High |
| Within twice the slots | Medium |
| Beyond that | Low |

**Rules**
- A student can hold at most 2 approved scholarships
- Applying requires a verified profile, eligibility, and an open deadline
- Applications needing re-verification move to the top of the admin's list

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, Tailwind CSS, React Router, Axios, Lucide icons |
| Backend | Node.js, Express, JWT authentication, bcrypt, Multer (uploads) |
| Database | MongoDB Atlas with Mongoose |
| AI | Google Gemini (document reading and verification) |

## Project structure

```
client/          React frontend
  src/pages/       one file per screen (student and admin)
  src/components/  reusable UI pieces
  src/api/         all backend calls in one place
server/          Express backend
  models/          User, Scholarship, Application, Notification
  routes/          API endpoints
  utils/           eligibility, priority, chance, AI verification
  seed.js          sample data
```

## Running locally

**Requirements:** Node.js 20+, a MongoDB Atlas connection string, a Gemini API key.

1. Create `server/.env` from `server/.env.example`:
   ```
   MONGO_URI=
   JWT_SECRET=
   PORT=5000
   GEMINI_API_KEY=
   ADMIN_INVITE_CODE=
   ```
2. Start the backend:
   ```
   cd server
   npm install
   npm run seed
   npm run dev
   ```
3. Start the frontend (in a second terminal):
   ```
   cd client
   npm install
   npm run dev
   ```
4. Open http://localhost:5173

**Sample logins (after seeding)**
- Admin: `admin@patrata.in` / `admin123`
- Students: printed by `npm run seed` (password `student123`)

## Team

- Bagavath Kumar S: team lead, admin module, AI verification, integration
- Raghul M: backend, database, ranking and application logic
- Gokul P: student module and onboarding

Built for INFINIX 26.
