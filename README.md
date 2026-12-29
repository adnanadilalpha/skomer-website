# Skomer beta preview

Use Node 22.23.2. Copy `.env.example` to `.env.local` and set the values for this machine. Run `npm ci`, `npm run build` and `npm start` from website. Open http://127.0.0.1:3210. The old static HTML page is retired.

## Environment

| Variable | Purpose |
| --- | --- |
| `SITE_URL` | Canonical origin for metadata, sitemap, Open Graph and beta CSRF checks. Use the live HTTPS origin before publishing. |
| `GTM_ID` | Google Tag Manager container (`GTM-…`). Leave empty to disable tracking. |
| `BETA_DIR` | Directory for `interest.sqlite`. Defaults to `.data`. |
| `BETA_RATE_LIMIT` | Max beta submissions per IP in 10 minutes. Defaults to 8. |
| `BETA_ALLOWED_ORIGINS` | Extra allowed form origins, comma-separated. |
| `RESEND_API_KEY` | Resend API key used to send beta emails. |
| `AUDIENCE_ID` | Resend audience or segment ID for the beta list. Adding contacts needs a full-access key. |
| `MAIL_FROM` | Verified sender, for example `noreply@getskomer.com`. |
| `MAIL_TO` | Inbox that receives new beta signup alerts. |

Keep secrets and machine-specific values in `.env.local`. Do not commit that file.

## Beta requests

Requests go to a local SQLite file under `.data`, or the directory specified by `BETA_DIR`. A repeated request adds only newly selected platforms. The form requires a valid email, at least one platform and consent. Cross-origin posts are rejected. Use the following from website to see demand and unique contacts without printing email addresses.

    sqlite3 .data/interest.sqlite 'select platform,count(*) from interest group by platform; select count(distinct email) from interest;'

After a new signup is saved, Resend emails the applicant a confirmation and sends `MAIL_TO` an alert. A later request that adds a platform sends an updated alert only. For invitation review, open the database locally with an authorized SQLite viewer. Protect the database as personal information. Before publishing, configure durable private storage and backups, HTTPS, request limits, abuse protection, email verification, withdrawal and deletion channels, retention terms and a reviewed privacy notice. Obtain approval before publishing or contacting anyone.

## Free local beta workflow

Run `npm run inbox` separately on this Mac and open http://127.0.0.1:3212 directly. Refresh to review requests and per-platform totals. Anyone using this Mac can access the local inbox while it runs. Never expose port 3212 or the database to the internet. The website and inbox must use the same `BETA_DIR`. Draft reply opens a single message in your default mail app for manual review. Only invite people who opted in.
