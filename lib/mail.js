import {readFileSync} from 'node:fs'
import path from 'node:path'
import {audienceId, mailFrom, mailReady, mailSiteUrl, mailTo, resendKey} from './env'

const FONT = "-apple-system,BlinkMacSystemFont,'Helvetica Neue',Arial,sans-serif"
const SERIF = "'Times New Roman',Times,serif"

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

function bannerAttachment() {
  const file = path.join(process.cwd(), 'public/assets/email-banner.jpg')
  return {
    filename: 'skomer.jpg',
    content: readFileSync(file).toString('base64'),
    content_type: 'image/jpeg',
    content_id: 'skomer-banner'
  }
}

async function resend(pathName, body, idempotencyKey) {
  const headers = {
    Authorization: 'Bearer ' + resendKey(),
    'Content-Type': 'application/json'
  }
  if (idempotencyKey) headers['Idempotency-Key'] = idempotencyKey
  const response = await fetch('https://api.resend.com' + pathName, {
    method: 'POST',
    headers,
    body: JSON.stringify(body)
  })
  const data = await response.json().catch(() => ({}))
  return {ok: response.ok, status: response.status, data}
}

function chips(platforms) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" align="center" style="margin:0 auto;">
    <tr>
      ${platforms.map(platform => `<td style="padding:0 4px 8px;">
        <span style="display:inline-block;padding:9px 16px;border:1px solid #d5dfea;border-radius:999px;background:#eaf3ff;color:#054eb2;font-family:${FONT};font-size:13px;font-weight:600;line-height:1;">${escapeHtml(platform)}</span>
      </td>`).join('')}
    </tr>
  </table>`
}

function button(href, label) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" width="100%">
    <tr>
      <td align="center" bgcolor="#082448" style="background:#082448;border-radius:40px;">
        <a href="${href}" style="display:block;padding:15px 25px;color:#ffffff;text-decoration:none;font-family:${FONT};font-size:15px;font-weight:600;line-height:1.2;">${label}</a>
      </td>
    </tr>
  </table>`
}

function layout({preheader, eyebrow, title, accent, body, cta}) {
  const site = escapeHtml(mailSiteUrl())
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="color-scheme" content="light">
  <meta name="supported-color-schemes" content="light">
  <title>Skomer</title>
</head>
<body style="margin:0;padding:0;background:#f7f9fc;color:#091733;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${preheader}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f7f9fc;">
    <tr>
      <td align="center" style="padding:32px 16px;">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:26px;overflow:hidden;">
          <tr>
            <td style="background:#0b2748;padding:0;line-height:0;">
              <img src="cid:skomer-banner" width="600" alt="Skomer" style="display:block;width:100%;max-width:600px;height:auto;border:0;">
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:34px 36px 8px;font-family:${FONT};">
              <p style="margin:0 0 14px;color:#005ee6;font-size:12px;letter-spacing:.16em;text-transform:uppercase;font-weight:700;">${eyebrow}</p>
              <h1 style="margin:0;color:#091733;font-size:42px;line-height:.98;font-weight:500;letter-spacing:-.045em;">
                ${title}<br>
                <em style="font-family:${SERIF};font-style:italic;font-weight:400;letter-spacing:-.04em;">${accent}</em>
              </h1>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:18px 40px 8px;font-family:${FONT};color:#495971;font-size:16px;line-height:1.55;">
              ${body}
            </td>
          </tr>
          ${cta ? `<tr>
            <td style="padding:18px 36px 8px;">
              ${button(site, cta)}
            </td>
          </tr>` : ''}
          <tr>
            <td align="center" style="padding:26px 36px 34px;font-family:${FONT};">
              <p style="margin:0;color:#53637b;font-size:14px;line-height:1.5;">Explore freely. <em style="font-family:${SERIF};font-style:italic;">Safe by design.</em></p>
              <p style="margin:10px 0 0;font-size:13px;"><a href="${site}" style="color:#005ee6;text-decoration:none;">getskomer.com</a></p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

export async function notifyBetaSignup({email, platforms, isNew}) {
  if (!mailReady()) return {sent: false, reason: 'mail_unconfigured'}
  const devices = platforms.join(', ')
  const safeEmail = escapeHtml(email)
  const results = {}
  const attachments = [bannerAttachment()]

  if (isNew) {
    results.confirm = await resend('/emails', {
      from: mailFrom(),
      to: [email],
      reply_to: mailTo(),
      subject: 'You’re on the Skomer beta list',
      attachments,
      text: `You’re on the Skomer beta list for ${devices}. We saved your request and will email you if a spot opens. No payment is required.\n\n${mailSiteUrl()}`,
      html: layout({
        preheader: 'Your Skomer beta request is saved. We will email you if a spot opens.',
        eyebrow: 'Beta request',
        title: 'You’re on the',
        accent: 'list.',
        cta: 'Back to Skomer ↗',
        body: `<p style="margin:0 0 18px;">Thanks for requesting a quieter, safer browser. We saved your place for these devices.</p>
          ${chips(platforms)}
          <p style="margin:16px 0 0;">If a spot opens, we’ll email your invitation. No payment is required, and there’s nothing else to do right now.</p>`
      })
    }, 'beta-confirm-' + email)
  }

  results.alert = await resend('/emails', {
    from: mailFrom(),
    to: [mailTo()],
    reply_to: email,
    subject: (isNew ? 'New Skomer beta request: ' : 'Updated Skomer beta request: ') + email,
    attachments,
    text: `${email} requested the Skomer beta for ${devices}.`,
    html: layout({
      preheader: `${email} requested the Skomer beta for ${devices}.`,
      eyebrow: isNew ? 'New beta request' : 'Updated beta request',
      title: isNew ? 'Someone joined' : 'Devices updated',
      accent: 'the list.',
      body: `<p style="margin:0 0 18px;"><a href="mailto:${safeEmail}" style="color:#005ee6;text-decoration:none;font-weight:650;">${safeEmail}</a> requested the Skomer beta.</p>
        <p style="margin:0 0 10px;color:#091733;font-size:13px;font-weight:650;letter-spacing:.04em;text-transform:uppercase;">Devices</p>
        ${chips(platforms)}`
    })
  }, 'beta-alert-' + email + '-' + platforms.slice().sort().join('-'))

  const segment = audienceId()
  if (segment) {
    results.audience = await resend('/contacts', {
      email,
      unsubscribed: false,
      segments: [{id: segment}]
    })
    if (!results.audience.ok) {
      results.audience = await resend('/audiences/' + segment + '/contacts', {
        email,
        unsubscribed: false
      })
    }
  }

  return {
    sent: Boolean(results.alert?.ok && (!isNew || results.confirm?.ok)),
    confirm: results.confirm ? results.confirm.ok : null,
    alert: results.alert?.ok || false,
    audience: results.audience ? results.audience.ok : null
  }
}
