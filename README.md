# Split Bills (Assessment ID: INT-03)

Node.js + Express API and a React (Vite) frontend for sharing trip expenses.

**Database:** in-memory storage (accepted by the brief). Data resets when the backend restarts.
The 3 demo users are seeded automatically on start.

## Run
Needs Node.js 20.19+ (22.12+ on Node 22).

Backend:

    cd backend
    npm install
    cp .env.example .env    # set JWT_SECRET and DEMO_PASSWORD
    npm start               # http://localhost:4000
    npm test

Frontend, in a second terminal:

    cd frontend
    npm install
    npm run dev             # http://localhost:5173

Log in as `amit`, `riya` or `neha` with your `DEMO_PASSWORD`.

## API
| Method | Path | Purpose |
|---|---|---|
| POST | /login | Returns a JWT |
| GET | /users | Seeded users |
| GET, POST | /groups | List or create groups |
| GET | /groups/:id | Expenses, balances, suggestions |
| POST | /groups/:id/expenses | Add an expense |
| POST | /groups/:id/settlements | Record a payment |

## Assumptions
- All members of a group share every expense.
- Any member can record an expense or payment on behalf of another.
- A payment cannot be more than what the payer owes or the receiver is owed.
- An unknown group returns 404; a non-member gets 403.

## Questions
**1. Uneven splits.** Each member gets `floor(amount / n)` paise. The leftover paise (fewer than n)
go one each to the first members, so ₹100 among 3 is 3334 + 3333 + 3333. If shares did not add up
to the total, money would be created or lost and the balances would not sum to zero.

**2. Stored or calculated balances.** I calculate them from expenses and payments on each request.
There is one source of truth, so balances cannot drift. The cost is that reading gets slower as
history grows. Stored balances are faster to read but must be updated in the same transaction as
every expense.

## Skipped / would improve
- A persistent database (PostgreSQL with transactions) and a migration.
- Hashed passwords and login rate limiting.
- API tests, pagination, editing and deleting expenses.
- The leftover paisa always goes to the same members; it could rotate.
- URL routing, so a refresh stays on the open group.
