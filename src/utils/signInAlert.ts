export function escapeSignInHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatAuthProviderLabel(signInProvider: string): string {
  const normalized = signInProvider.trim().toLowerCase();
  if (normalized === 'google.com') return 'Google Account';
  if (normalized === 'phone') return 'Phone Number (SMS OTP)';
  if (normalized === 'password') return 'Email & Password';
  if (normalized === 'email_link') return 'Email Sign-In Link';
  return 'Beau Rivage Account';
}

export function maskPhoneNumber(phone: string): string {
  const clean = phone.trim();
  if (clean.length <= 6) return clean;
  return `${clean.slice(0, 3)}••••${clean.slice(-4)}`;
}

export function maskEmailAddress(email: string): string {
  const clean = email.trim();
  const atIdx = clean.indexOf('@');
  if (atIdx <= 1) return clean;
  const local = clean.slice(0, atIdx);
  const domain = clean.slice(atIdx);
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}***${domain}`;
}

export function isValidE164Phone(phone: string): boolean {
  return /^\+[1-9]\d{6,14}$/.test(phone.trim());
}

export function normalizePhoneToE164(raw: string, defaultCountryCode = '+91'): string {
  const trimmed = raw.trim().replace(/[\s\-()]/g, '');
  if (!trimmed) return '';
  if (trimmed.startsWith('+')) return trimmed;
  if (trimmed.startsWith('00')) return `+${trimmed.slice(2)}`;
  const digitsOnly = trimmed.replace(/\D/g, '');
  if (!digitsOnly) return '';
  const cc = defaultCountryCode.startsWith('+') ? defaultCountryCode : `+${defaultCountryCode}`;
  return `${cc}${digitsOnly}`;
}

export function buildSignInSmsBody(params: {
  displayName?: string;
  action: 'signin' | 'signup';
  phoneNumber: string;
  timestampIso: string;
}): string {
  const greeting = params.displayName ? `Hi ${params.displayName.slice(0, 30)}, ` : '';
  const verb = params.action === 'signup' ? 'new account registration' : 'sign-in';
  const dateLabel = new Date(params.timestampIso).toUTCString();
  return `${greeting}Beau Rivage security alert: We detected a ${verb} via SMS (${maskPhoneNumber(
    params.phoneNumber
  )}) on ${dateLabel}. If this was not you, please reset access immediately.`;
}

export function buildSignInEmailPayload(params: {
  recipientEmail: string;
  displayName?: string;
  signInProvider: string;
  action: 'signin' | 'signup';
  timestampIso: string;
  appOrigin: string;
}): { subject: string; htmlContent: string; textContent: string } {
  const providerLabel = formatAuthProviderLabel(params.signInProvider);
  const safeName = (params.displayName || 'Valued Client').trim().slice(0, 80);
  const actionTitle =
    params.action === 'signup' ? 'Welcome to Beau Rivage' : 'New Sign-In to Your Beau Rivage Account';
  const actionPhrase =
    params.action === 'signup' ? 'a new account was created' : 'a new sign-in was recorded';
  const formattedTime = new Date(params.timestampIso).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata',
  });
  const safeOrigin = /^https?:\/\//i.test(params.appOrigin)
    ? params.appOrigin.replace(/\/+$/, '')
    : 'https://beaurivage.maison';
  const accountUrl = `${safeOrigin}/account`;

  const subject =
    params.action === 'signup'
      ? 'Welcome to Beau Rivage — Your Account Is Ready'
      : `Security Alert: New ${providerLabel} Sign-In to Beau Rivage`;

  const htmlContent = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8" /><title>${escapeSignInHtml(subject)}</title></head>
<body style="margin:0;padding:24px;background:#FBF8F3;color:#1C1612;font-family:Georgia,serif;">
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:580px;margin:0 auto;background:#FFFFFF;border:1px solid #DFD5C5;">
    <tr>
      <td style="background:#140F0C;padding:28px 32px;text-align:center;border-bottom:2px solid #C69D58;">
        <div style="font-size:11px;letter-spacing:0.22em;text-transform:uppercase;color:#C69D58;font-family:sans-serif;">Maison Security Notice</div>
        <h1 style="margin:8px 0 0;font-size:26px;font-weight:500;color:#FBF8F3;letter-spacing:0.06em;">BEAU RIVAGE</h1>
      </td>
    </tr>
    <tr>
      <td style="padding:32px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;line-height:1.6;">
        <h2 style="margin:0 0 12px;font-family:Georgia,serif;font-size:22px;font-weight:500;color:#1C1612;">${escapeSignInHtml(actionTitle)}</h2>
        <p style="margin:0 0 18px;font-size:14px;color:#4D4036;">
          Dear ${escapeSignInHtml(safeName)}, we are letting you know that ${escapeSignInHtml(actionPhrase)} for your Beau Rivage account.
        </p>
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#F7F2EA;border:1px solid #E5DCCB;margin:0 0 22px;font-size:13px;">
          <tr>
            <td style="padding:10px 14px;color:#6E5C4E;width:38%;border-bottom:1px solid #E5DCCB;">Account Email</td>
            <td style="padding:10px 14px;color:#1C1612;font-weight:600;border-bottom:1px solid #E5DCCB;">${escapeSignInHtml(params.recipientEmail)}</td>
          </tr>
          <tr>
            <td style="padding:10px 14px;color:#6E5C4E;border-bottom:1px solid #E5DCCB;">Sign-In Method</td>
            <td style="padding:10px 14px;color:#1C1612;font-weight:600;border-bottom:1px solid #E5DCCB;">${escapeSignInHtml(providerLabel)}</td>
          </tr>
          <tr>
            <td style="padding:10px 14px;color:#6E5C4E;">Timestamp (IST)</td>
            <td style="padding:10px 14px;color:#1C1612;">${escapeSignInHtml(formattedTime)}</td>
          </tr>
        </table>
        <p style="margin:0 0 20px;font-size:13px;color:#5A4B3E;">
          If this was you, no action is needed. If you did not authorize this sign-in, please open your account and sign out or change your password immediately.
        </p>
        <a href="${escapeSignInHtml(accountUrl)}" style="display:inline-block;padding:12px 24px;background:#B84A24;color:#FBF8F3;text-decoration:none;font-size:11px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;">Manage Account</a>
      </td>
    </tr>
    <tr>
      <td style="padding:16px 32px;background:#FBF8F3;border-top:1px solid #E5DCCB;font-family:sans-serif;font-size:11px;color:#7A6859;text-align:center;">
        Sent automatically by Beau Rivage Maison · Security notification
      </td>
    </tr>
  </table>
</body>
</html>`;

  const textContent = [
    'BEAU RIVAGE — Account Security Notice',
    '',
    `Dear ${safeName},`,
    '',
    `We are confirming that ${actionPhrase} for your Beau Rivage account.`,
    `Account Email: ${params.recipientEmail}`,
    `Sign-In Method: ${providerLabel}`,
    `Timestamp (IST): ${formattedTime}`,
    '',
    `Manage your account: ${accountUrl}`,
    '',
    'If this was not you, please sign out and update your account credentials immediately.',
  ].join('\n');

  return { subject, htmlContent, textContent };
}
