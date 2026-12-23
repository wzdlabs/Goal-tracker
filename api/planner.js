import { readFileSync } from 'node:fs'
import { createHmac, timingSafeEqual } from 'node:crypto'

const cookieName = '__Host-orbit'
const lifetime = 7 * 24 * 60 * 60
let planner

function loginPage(retry) {
  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#0b0d10"><title>Unlock Orbit · Goal Planner</title>
<style>
*{box-sizing:border-box}
body{margin:0;min-height:100vh;min-height:100svh;display:grid;place-items:center;background:radial-gradient(ellipse at top,#15302c66,transparent 55%),#0b0d10;color:#f5f6fa;font:16px -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;padding:20px;color-scheme:dark}
main{width:min(100%,405px);background:#15181e;border:1px solid #2c3038;border-radius:24px;padding:clamp(24px,6vw,38px);box-shadow:0 20px 60px #0003}
header{display:flex;align-items:center;gap:9px;font-size:25px;font-weight:690;letter-spacing:-1px}
h1{font-size:26px;letter-spacing:-.9px;margin:34px 0 22px}
label{color:#c7cfdb;font-size:14px;font-weight:500}
input,button{font:inherit;width:100%;min-height:50px;border-radius:12px;padding:0 14px}
input{margin:9px 0 18px;background:#0e1116;border:1px solid #373d47;color:white}
button{cursor:pointer;background:#66ebc3;color:#08251d;border:0;font-weight:640}
:focus-visible{outline:2px solid #66ebc3;outline-offset:3px}
p{color:#ff9b9b;font-size:14px;line-height:1.45;margin:0 0 18px}
</style></head>
<body><main><header><svg width="37" height="37" viewBox="0 0 40 40" fill="none" stroke="#66ebc3" aria-hidden="true">
<circle cx="20" cy="20" r="14.4" stroke-width="3.3"/><ellipse cx="20" cy="20" rx="21" ry="6.2" stroke-width="2.5" transform="rotate(-40 20 20)"/><circle cx="34" cy="8" r="3.9" fill="#66ebc3" stroke="#15181e" stroke-width="1.5"/></svg>Orbit</header>
<h1>Unlock your planner</h1>
<form method="post" action="/">
<label for="password">Password</label>
<input type="password" id="password" name="password" placeholder="Enter password" required maxlength="256" autocomplete="current-password" autocapitalize="none" spellcheck="false">
${retry ? '<p role="alert">Incorrect password. Please try again.</p>' : ''}
<button type="submit">Open planner</button>
</form></main></body></html>`
}

export default function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store')
  res.setHeader('X-Robots-Tag', 'noindex, nofollow')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Content-Security-Policy', "frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  const password = process.env.ORBIT_PASSWORD
  const secret = process.env.ORBIT_SESSION_SECRET
  if (!password || !secret) return res.status(503).end('Planner access is not configured.')
  const now = Math.floor(Date.now() / 1000)
  const sign = (value) => createHmac('sha256', secret).update(value).digest('base64url')
  const matches = (a, b) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b))
  const signature = (expires) => sign('session:' + expires + ':' + password)
  if (req.method === 'POST') {
    const input = req.body?.password
    if (
      typeof input !== 'string' ||
      input.length > 256 ||
      !matches(sign('password:' + input), sign('password:' + password))
    ) {
      return res.status(401).end(loginPage(true))
    }
    const expires = now + lifetime
    res.setHeader(
      'Set-Cookie',
      cookieName +
        '=' +
        expires +
        '.' +
        signature(expires) +
        '; Path=/; Max-Age=' +
        lifetime +
        '; Secure; HttpOnly; SameSite=Lax',
    )
    res.setHeader('Location', '/')
    return res.status(303).end()
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') return res.status(405).end()
  const session = req.cookies?.[cookieName] || ''
  const parts = /^(\d{10})\.([A-Za-z0-9_-]{43})$/.exec(session)
  if (!parts || Number(parts[1]) <= now || !matches(parts[2], signature(parts[1]))) {
    return res.status(200).end(loginPage(false))
  }
  planner ??= readFileSync('dist/index.html')
  return res.status(200).end(planner)
}
