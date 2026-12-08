# YES Technology server and admin dashboard

Receives workshop bookings and student applications from the website, stores uploads privately, emails admissions, sends WhatsApp confirmations, and gives the admin office a login-protected dashboard at `/admin`.

## Run it
1. Node 20.6 or newer. `npm install`
2. `cp .env.example .env` and fill it in. Make the admin password hash with `node server.js --hash "a long password"`.
3. `npm start`. With `SMTP_HOST` and `WA_TOKEN` empty it runs in test mode: submissions are stored and the email and WhatsApp messages are only logged.
4. Put it behind HTTPS (Caddy, nginx or your host). Use a subdomain such as `api.yestechnology.co.za`, and optionally `admin.yestechnology.co.za` pointing at the same server (`/admin`).
5. In the website file, set `API_BASE` to the server's address and set `FORM_URL` to the hosted PDF. Add the site's origin to `ALLOWED_ORIGINS`.

## WhatsApp templates (create and get approved in Meta Business Manager, category Utility, language English)
Business-initiated WhatsApp messages only work with approved templates, so these must exist before live use. Two variables each: {{1}} = name, {{2}} = reference.

- `yes_booking_received`: Hello {{1}}, thank you for your workshop appointment request (reference {{2}}). We have received your request, and someone from YES Technology & Services will call you to agree the date and time.
- `yes_application_received`: Hello {{1}}, thank you. We have received your registration form (reference {{2}}). Admissions will contact you about the next steps.

You also need a WhatsApp Business account and phone number registered with Meta, a permanent access token (`WA_TOKEN`) and the phone number ID (`WA_PHONE_ID`).

## What it does
- Checks every field again on the server, limits requests per IP, only accepts the website's origin, and needs a delay since the form loaded.
- Accepts PDF, JPG and PNG up to 5 MB, checks the real file type, stores files under random names with owner-only permissions, outside any web folder.
- Emails contain no personal details beyond name and number. Documents are only viewable by signing in to the dashboard.
- If WhatsApp or email fails, the submission is still saved and the dashboard marks it "failed" so staff can phone the person.
- Dashboard: sign-in with rate limiting and an 8-hour session, filters, status tracking, file downloads, and an audit log table of logins, views and downloads.
- Deletes records older than `RETENTION_DAYS` once you set it.

## Hardening setup

### 1. Virus scanning (ClamAV)
The server sends every upload to ClamAV's `clamd` before saving it, and rejects infected files. If the scanner is unreachable the upload is refused (it fails closed), and in production the server will not start without a scanner.
- Ubuntu/Debian: `sudo apt install clamav-daemon` (it downloads signature updates automatically). Either set `CLAMD_SOCKET=/var/run/clamav/clamd.ctl` and add the server's user to the `clamav` group, or let clamd listen on 127.0.0.1:3310 and set `CLAMD_HOST=127.0.0.1`.
- Check it: `systemctl status clamav-daemon`. Keep the signatures updating (`clamav-freshclam` service).

### 2. Admin only from the office network
`ADMIN_ALLOWED_IPS` takes the office's public IPv4 address or ranges, e.g. `196.0.2.10,196.0.3.0/24`. Anyone else gets a plain 404 for `/admin`, including the API and file downloads. If it is empty the admin site is blocked for everyone.
- The office needs a fixed public IP address (ask the internet provider). If the office address changes, use a VPN with a fixed exit address instead.
- Set `TRUST_PROXY` correctly (`1` behind one proxy) so the server sees the real visitor address, and make sure the proxy overwrites `X-Forwarded-For` rather than passing the visitor's own value. Also block `/admin` at the proxy for the same addresses, as a second lock.

### 3. Encrypted disk and backups
- Encrypted disk: use your host's encrypted volume, or on your own Linux server: `sudo cryptsetup luksFormat /dev/sdX`, `sudo cryptsetup open /dev/sdX yesdata`, `sudo mkfs.ext4 /dev/mapper/yesdata`, mount it at `/srv/yes-data` and set `DATA_DIR=/srv/yes-data`. Decide who holds the unlock passphrase and where it is stored safely.
- Backups: `backup.sh` makes a consistent copy of the database plus uploads, encrypts it (GPG, AES-256), checks it can be decrypted, deletes copies older than `KEEP_DAYS` (default 30) and can send the file off the server through `BACKUP_UPLOAD_CMD` (for example an `rclone copy` command). Cron example, nightly at 02:00:
  `0 2 * * * DATA_DIR=/srv/yes-data BACKUP_DIR=/srv/yes-backups BACKUP_PASSPHRASE_FILE=/root/yes-backup.key KEEP_DAYS=30 /opt/yes-server/backup.sh`
- Keep the backup passphrase somewhere other than the server, and keep copies off the server. Practise a restore: stop the server, then `BACKUP_PASSPHRASE_FILE=... ./restore.sh backup.tar.gz.gpg /empty/dir` and copy `yes.db` and `uploads/` into `DATA_DIR`.
- Backups still hold records after they are deleted from the live system. Keep `KEEP_DAYS` no longer than the retention period you adopt.

### 4. Retention
Set `RETENTION_DAYS_APPLY`, `RETENTION_DAYS_BOOK` and `RETENTION_DAYS_ENQUIRY` (or `RETENTION_DAYS` for all). Records older than that are deleted daily, with their uploaded files, and the clean-up is logged. A blank value keeps that kind until staff delete it, and the server warns about it at startup. Staff can also delete one submission from the dashboard (for example after a deletion request). The College must choose the periods, taking its record-keeping duties to QCTO, DHET and the SETAs into account.

## Before going live
- Not included: two-factor sign-in for the admin (the office-network limit is the main control), and encryption inside the application itself (the disk and backups are encrypted instead).
- Name the Information Officer, and sign operator agreements with the host, email provider and Meta.
- The scanner was tested here against a stand-in that speaks clamd's protocol, not a real ClamAV. Run one test with the real daemon: upload the harmless EICAR test file and confirm it is refused.
- Endpoints: `/api/book`, `/api/apply` and `/api/enquiry`.
