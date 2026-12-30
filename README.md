# PaperTrail

## Run
    npm install
    npm run dev     # creates and loads the database, then open http://localhost:3000
    npm test

## Choices where rules or data were unclear
- Today is fixed in `lib/config.ts`. History uses the real clock.
- Holds do not pause the due date.
- No skipping or going back. Delivered orders cannot change.
- "Late" wins over "At risk".
- Emails are trimmed and lowercased.
- PT-1009 had no hold reason: imported as "Reason not recorded".
- PT-1007 and PT-1008 look like duplicates: both kept, to be confirmed.
- `neededBy` affects Today's 10, not the due date.
- Customers do not see hold reasons, staff names or history.

## Part 2
Today's 10 lists orders that can still be saved first (at risk, or needed before our due date), earliest date first. Then late orders, issued ones first since only delivery is left. Then the rest by date. Each pick shows why. On-hold orders are included because chasing is work.

It picks badly when a quick fix sits low: PT-1004 may only need a message asking for a clearer passport scan, but it misses the list while its clock runs.

Before building more I would ask: Is a new late order worse than making a late one wait longer? What does "work on" include? Does missing `neededBy` cost the customer a visa or a job?

## New tool: Prisma
- **How I learned it:** I started from the schema file, then followed one action from the button to the database.
- **What confused me:** `db push` changes the database, while `generate` only creates code.

## How I used AI
I used Claude for planning and coding. I gave it the full task brief, the sample
data and my requirements: simple, readable code with no unnecessary libraries.
It first proposed a plan, then wrote the code and a README draft.

For Part 2, we compared several ideas, and each had a gap. For example, "quick
wins" can ignore new or difficult orders, "customer deadline first" pushes down
customers who gave no date, and a points score depends on guessed weights.

I chose priority groups: orders that can still be saved, then late orders, then
the rest, using `neededBy` when it is earlier than our due date. It is easy to
explain, but it has a gap: a quick fix can sit too low. PT-1004 may only need a
clearer passport scan, yet it misses the top 10.

**What AI got wrong:** its first plan ignored the `neededBy` field. This changed
after reviewing the sample data.

**What I checked:** all 5 tests passed, and the due dates and late/at risk
labels matched the expected results table.

## Unfinished and next
- No login: team pages are open to anyone with the link. Add this before using real data.
- No rate limit on the status page, no undo, no duplicate flag in the UI.
- Next: add a team login first, then flag possible duplicates and allow undo.


Time spent: 5 hours
