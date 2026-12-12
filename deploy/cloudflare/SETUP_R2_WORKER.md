# Cloudflare R2 + Secure Edge Worker Setup (0% VPS Bandwidth)

## Step 1: Keep R2 Bucket 100% Private
1. In **Cloudflare Dashboard → R2**, create your bucket (e.g. `xyzsoftware-lms-assets`).
2. Keep **Public Access (`r2.dev`) = DISABLED**.
3. Create an **R2 API Token** with **Object Read & Write** permissions for this bucket, and note:
   - `Account ID`
   - `Access Key ID`
   - `Secret Access Key`

## Step 2: Deploy the Secure Edge Worker
1. Go to **Cloudflare Dashboard → Workers & Pages → Create → Create Worker** (name: `lms-r2-gateway`).
2. Paste the contents of [`r2-auth-worker.js`](./r2-auth-worker.js) and click **Deploy**.
3. Go to **Worker → Settings → Variables & Secrets**:
   - **R2 Bucket Binding:** Variable name = `R2_BUCKET`, Bucket = your private R2 bucket.
   - **Secret:** Variable name = `SERVER_PEPPER`, Value = exact `SERVER_PEPPER` from KVM-8 `backend/.env`.
4. Go to **Worker → Settings → Domains & Routes → Add Custom Domain**:
   - Add `assets.xyzsoftware.in` (Cloudflare automatically issues SSL & routes traffic).

## Step 3: Enable R2 in KVM-8 `backend/.env`
Add these lines to `/var/www/game_platform_lms/backend/.env`:
```env
R2_ENABLED=true
R2_ACCOUNT_ID=<YOUR_CLOUDFLARE_ACCOUNT_ID>
R2_ACCESS_KEY_ID=<YOUR_R2_ACCESS_KEY_ID>
R2_SECRET_ACCESS_KEY=<YOUR_R2_SECRET_ACCESS_KEY>
R2_BUCKET_NAME=<YOUR_R2_BUCKET_NAME>
R2_PUBLIC_BASE_URL=https://assets.xyzsoftware.in
```
Then reload PM2 (`pm2 reload lms-api --update-env`).

## Step 4: How It Works
- **Admin File Manager** uploads, unzips, edits, renames, moves, and deletes directly inside **Cloudflare R2**.
- **Public/Private Toggle** in Admin Panel automatically syncs `.lms-visibility.json` to R2.
- **0% VPS Bandwidth:** Students stream all games, images, and MP4 videos directly from `https://assets.xyzsoftware.in/...` via Cloudflare Edge (`$0` egress).
- **Private Lock:** Unauthenticated direct URLs return `403 Forbidden`; logged-in LMS students receive auto-signed `?token=` URLs that work across every nested game asset and MP4 video.
