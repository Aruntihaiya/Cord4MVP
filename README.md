# Payout Management MVP

A secure, role-based payout management system built with Next.js, MongoDB, and Tailwind CSS.

## Features
- **Role-Based Access Control (RBAC)**: Enforced both on Frontend and Backend (via Middleware and API helpers).
- **Two Roles**:
  - `OPS`: Create vendors, create payouts (Draft), and submit payouts.
  - `FINANCE`: Approve or Reject (with mandatory reason) submitted payouts.
- **Audit Trail**: Detailed history for every status change in a payout.
- **Real-time Status Updates**: Smooth transitions and UI feedback.
- **Responsive & Modern Design**: Clean aesthetics using Tailwind CSS and Lucide-react.

## Tech Stack
- **Framework**: Next.js 15 (App Router)
- **Database**: MongoDB Atlas (Mongoose)
- **Auth**: JWT-based session management with HttpOnly cookies.
- **Styling**: Tailwind CSS
- **Design Pattern**: Service Layer Pattern (logic separated from routes)

## Project Structure
- `src/app/api`: Clean API routes using services.
- `src/services`: Business logic layer (payouts, vendors, auth).
- `src/models`: Mongoose schemas.
- `src/components`: Organized by category (auth, layout).
- `src/lib`: Shared utilities (db connection, jwt, auth helpers).
- Node.js (v18+)
- Local MongoDB or MongoDB Atlas URI

## Setup & Running

1. **Clone the repository** (or extract files).
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Configure Environment**:
   Create a `.env.local` file in the root:
   ```env
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=any_random_string
   ```
4. **Seed Database**:
   Add the initial users (OPS and FINANCE) to your database:
   ```bash
   npx tsx seed.ts
   ```
5. **Run Development Server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Assumptions & Design Decisions
- **Session Management**: Used JWT stored in HttpOnly cookies for security. 
- **Audit Trail**: Every action (Created, Submitted, Approved, Rejected) is stored in a separate `payout_audits` collection for a clean immutable log.
- **Backend Enforcement**: Middleware checks for the presence of a valid JWT, and individual API routes check for specific roles using an `authorize` helper.
- **UI State**: Used React Context for global auth state and LocalStorage for persisting user info (email/role) across reloads without repeated API calls.

## Test Users
- `ops@demo.com` / `ops123`
- `finance@demo.com` / `fin123`
