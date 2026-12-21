# Connect your free online storage (Supabase) — about 10 minutes

Why: the old admin saved everything inside your browser (about 5 MB, and invisible to visitors).
With Supabase your projects and photos are stored online for free (1 GB of photos, no credit card),
and every visitor can see them.

You only do this once.

---

## Step 1 — Create your free Supabase project
1. Go to **supabase.com** → **Start your project** → sign in with GitHub.
2. Click **New project**.
   - Name: `yoshit-portfolio`
   - Database password: make one up and save it somewhere (the website does not use it).
   - Region: **South Asia (Mumbai)** (closest to you = fastest).
3. Click **Create new project** and wait 1–2 minutes.

## Step 2 — Run the setup script
1. Open `supabase-setup.sql` from this folder in Notepad / VS Code.
2. Find the line marked `<<< EDIT THIS >>>` and change `YOUR_ADMIN_EMAIL` to **the email you will log in with**.
   Keep the quotes. Example: `lower('yoshit@gmail.com')`
3. Select everything in the file and copy it.
4. In Supabase: left menu → **SQL Editor** → **New query** → paste → click **Run**.
5. You should see **Success. No rows returned.** (You can safely run it again if needed.)

This creates the projects table and the photo storage, and sets the rules:
**everyone can look, only your email can add / edit / delete.**

## Step 3 — Create your admin login
1. Left menu → **Authentication** → **Users** → **Add user** → **Create new user**.
2. Email: the **same email** as in Step 2. Choose a strong password.
3. Tick **Auto Confirm User** → **Create user**.
4. Extra safety: **Authentication** → **Sign In / Providers** (or **Settings**) → turn **OFF**
   "Allow new users to sign up". (The setup script already blocks other emails; this is a second lock.)

## Step 4 — Copy your two keys
1. Left menu → **Project Settings** → **API** (may be called **API Keys**).
2. Copy the **Project URL** (looks like `https://abcdefgh.supabase.co`).
3. Copy the **anon / publishable** key (a long text).
   - ⚠️ Never use the `service_role` / `secret` key. That one must stay private.

## Step 5 — Paste them into the website
Open `js/config.js` and fill in the two empty quotes:

```js
window.PORTFOLIO_CONFIG = {
  SUPABASE_URL: 'https://abcdefgh.supabase.co',
  SUPABASE_KEY: 'your-anon-or-publishable-key',
  BUCKET: 'portfolio'
};
```
These two values are public by design, so it is fine to put them on GitHub.

## Step 6 — Publish
```bash
git add .
git commit -m "connect Supabase storage"
git push
```
Netlify redeploys in about 30 seconds.

## Step 7 — Use it
1. Open `yourwebsite/pages/admin.html` and log in with the email + password from Step 3.
2. If you used the old admin in this browser, a blue banner says
   **"Found N projects saved in this browser… Move online now?"** → click **Move online**.
   (Open the admin in the same browser you used before.)
3. Click **+ Add Project**, add up to 4 photos, **Save**. Visitors see it immediately.

---

## Good to know
- **Free limits:** 1 GB of photos, 5 GB of visitor traffic per month. Each photo is shrunk to
  at most 1600 px when you upload (usually 150–400 KB), so 1 GB holds thousands of photos.
- **Sleeping projects:** Supabase pauses free projects after about a week with no activity at all.
  Normal visits to your site keep it awake. If it ever pauses, open the Supabase dashboard and
  click **Restore project** — your data is kept.
- **Order:** newest project first. The first 3 appear on the home page.
- **Old password:** the previous admin password was written inside `admin.html` on GitHub.
  Don't use that password anywhere else. The new admin has no password in the code.
- You can keep the Netlify `_headers` password on `/pages/admin.html` as an extra lock (optional).

## If something goes wrong
| You see | Fix |
|---|---|
| "Supabase isn't connected yet" on the admin page | `js/config.js` is still empty or not pushed yet (Step 5–6). |
| "Wrong email or password" | Use the user you created in Step 3, not your Supabase account login. |
| "Not allowed — check that the admin email…" | The email in `supabase-setup.sql` must match your login email. Fix it and run the script again. |
| "Photo bucket not found" | Run `supabase-setup.sql` (Step 2). |
| Work page says "Projects could not be loaded" | Check the URL/key in `js/config.js` have no extra spaces; check the project isn't paused. |
