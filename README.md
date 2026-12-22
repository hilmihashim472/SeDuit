<picture>
  <source media="(prefers-color-scheme: dark)" srcset="logo/seduit-logo-light.svg">
  <img src="logo/seduit-logo.svg" alt="SeDuit" width="320">
</picture>

# SeDuit

A money diary for your phone. Write down money in and money out, where it came from or went, what it was for, and whether it was cash, online, debit card or credit card. Pundi, a little coin purse, keeps you company.

- **Home**: money left, this month in and out, how much you can spend a day, latest records, and **Add again** for the things you pay for often
- **Commitments**: rent, loans, bills. Set up once, listed every month with a due day, ticked off when paid (which adds the record for you)
- **Records**: every record by month, with search and filters. Swipe to change month, or tap its name to jump
- **Report**: this month against the last one, six months side by side, then what it was for, kind of money, and who. Tap any bar to see its records
- **Me**: monthly limit, starting money, currency, light or dark, backup, spreadsheet export, password

React and Vite in the browser, Node and Express on the server, Postgres for the data. One container serves both the app and its API.

## Put it online with Coolify

**1. Make the database.** In your project, choose **New > PostgreSQL** and start it. Copy its **internal** Postgres URL. Leave public access off.

**2. Add the app.** In the same project and on the same server, choose **New**, pick this repository and its branch, then set:

| Setting | Value |
| --- | --- |
| Build Pack | `Dockerfile` |
| Ports Exposes | `3000` |
| Domains | your address, starting with `https://` |

Using the `Docker Compose` build pack instead? That works too. End the domain with the port, like `https://money.example.com:3000`. Visitors still use the address without it.

**3. Add the environment variables.** To move to another database later, change `DATABASE_URL` here and deploy again. No file needs editing.

| Name | Value |
| --- | --- |
| `DATABASE_URL` | the internal URL from step 1 |
| `ALLOW_SIGNUP` | leave it out, or `true` to let other people make accounts |

**4. Deploy, then open the address and create your account straight away.** The first person to sign up gets in, and after that sign-up closes. The tables are made for you on the first start, and later changes to them run by themselves.

**5. Turn on backups.** Open the database in Coolify and add a schedule under **Backups**. This is your money history, so do not skip it.

Use `https`. Without it the password travels in the open, and the app cannot be installed on a phone or opened offline.

### If something is wrong

| What you see | What to do |
| --- | --- |
| `DATABASE_URL is not set`, or `required variable DATABASE_URL is missing a value` | Add it in step 3, then deploy again |
| `Waiting for the database` with `ENOTFOUND` or `EAI_AGAIN` | The app cannot find the database. Check it is running, that `DATABASE_URL` is its internal URL, and that both use the same server and destination. `docker-compose.yml` expects the destination network to be called `coolify`, which is the usual name |
| `Waiting for the database` over and over | Check the database is running, and that the app and database are on the same server and network |
| Bad Gateway | Check Ports Exposes is `3000` |
| Forgot your password | Open the app's **Terminal** in Coolify and run `npm run reset-password -- yourname` |

## Moving records from the first version

In the old app: **Me > Save a backup**. In the new one: **Me > Restore a backup**, and choose that file. An empty account also takes over the limit and currency.

## Run it on your computer

You need Node 22.12 or newer, and Docker for the database.

```
npm install
cp .env.example .env
docker compose -f docker-compose.local.yml up -d db
npm run dev          # http://localhost:5173
```

`docker compose -f docker-compose.local.yml up --build` runs the finished container instead, at http://localhost:3000.

```
npm test             # logic only
TEST_DATABASE_URL=postgres://seduit:seduit@localhost:5432/seduit npm test     # also the API, in a temporary schema
```

## How it is kept safe

- Passwords are stored as scrypt hashes. The sign-in cookie cannot be read by scripts, and the database holds only a hash of it.
- Ten wrong passwords from one address in 15 minutes and it has to wait.
- Every query is tied to the signed-in person. Other websites cannot act for them.
- With no connection you can still read what the app last saw. That copy stays on the device until you sign out. Saving needs a connection.

## Files

| Where | What |
| --- | --- |
| `src/screens/` | Home, Records, Report, Commitments, Me, sign-in |
| `src/components/` | The add and edit forms, rows and other shared parts |
| `src/useAccount.js` | Loading and saving, and the offline copy |
| `src/motion.js`, `src/theme.js` | Slides, swipes and counting; light and dark |
| `src/art/` | Pundi, the pictures and the logo, all hand-drawn SVG. No emoji, no icon library |
| `src/style.css` | Colours (light and dark), layout, Pundi's movements |
| `shared/logic.js` | Amounts, dates, totals, search and input checks, used by both sides |
| `server/app.js` | The API |
| `server/auth.js` | Passwords and sessions |
| `server/migrations/` | Database tables. Add `003_something.sql` to change them, never edit an old one |
| `public/sw.js` | Lets the app open with no signal |
| `logo/` | The logo files |

The font is Plus Jakarta Sans, under the SIL Open Font License (see `src/fonts/`).
