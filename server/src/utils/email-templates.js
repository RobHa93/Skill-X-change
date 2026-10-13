// E-Mail-Vorlagen. Alle Benutzereingaben werden hier – bei der Ausgabe – HTML-escaped.
// Gespeichert werden die Eingaben unverändert (React escaped im Frontend selbst).

const BRAND_COLOR = '#455841';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function layout(content) {
  return `
    <div style="font-family: Arial, Helvetica, sans-serif; max-width: 600px; margin: 0 auto; color: #1E2820; line-height: 1.5;">
      ${content}
      <hr style="border: none; border-top: 1px solid #E3EADD; margin: 24px 0;">
      <p style="font-size: 12px; color: #6b7280;">skillXchange – Plattform für Dienstleistungen und Vermietungen in deiner Region</p>
    </div>
  `;
}

function button(href, label) {
  return `<a href="${escapeHtml(href)}" style="display:inline-block;padding:12px 24px;background:${BRAND_COLOR};color:#fff;text-decoration:none;border-radius:999px;font-weight:bold;">${escapeHtml(label)}</a>`;
}

function contactRequestMail({ listingTitle, senderName, senderEmail, message }) {
  const subject = `Neue Anfrage für Ihr Inserat: ${listingTitle}`;
  const html = layout(`
    <h2 style="margin-top: 0;">Neue Kontaktanfrage</h2>
    <p>Jemand interessiert sich für Ihr Inserat <strong>${escapeHtml(listingTitle)}</strong>.</p>
    <p><strong>Von:</strong> ${escapeHtml(senderName)} (${escapeHtml(senderEmail)})</p>
    <p><strong>Nachricht:</strong></p>
    <p style="background: #F2F5EF; padding: 12px 16px; border-radius: 8px;">${escapeHtml(message).replace(/\n/g, '<br>')}</p>
    <p>Antworten Sie einfach auf diese E-Mail – die Antwort geht direkt an ${escapeHtml(senderEmail)}.</p>
    <p style="font-size: 13px; color: #6b7280;">skillXchange vermittelt nur den Kontakt. Abwicklung und Zahlung erfolgen direkt zwischen Ihnen und der anfragenden Person.</p>
  `);
  const text = [
    `Neue Kontaktanfrage für Ihr Inserat "${listingTitle}"`,
    '',
    `Von: ${senderName} (${senderEmail})`,
    '',
    message,
    '',
    `Antworten Sie direkt auf diese E-Mail oder an ${senderEmail}.`,
  ].join('\n');
  return { subject, html, text };
}

function passwordResetMail({ firstName, resetUrl, validMinutes }) {
  const subject = 'Passwort zurücksetzen – skillXchange';
  const html = layout(`
    <h2 style="margin-top: 0;">Passwort zurücksetzen</h2>
    <p>Hallo ${escapeHtml(firstName)},</p>
    <p>Sie haben eine Anfrage zum Zurücksetzen Ihres Passworts gestellt. Klicken Sie auf den folgenden Link:</p>
    <p>${button(resetUrl, 'Passwort zurücksetzen')}</p>
    <p>Dieser Link ist ${validMinutes} Minuten gültig und kann nur einmal verwendet werden.
       Nach dem Zurücksetzen werden Sie auf allen Geräten abgemeldet.</p>
    <p>Falls Sie diese Anfrage nicht gestellt haben, können Sie diese E-Mail ignorieren.</p>
  `);
  const text = [
    `Hallo ${firstName},`,
    '',
    'Über folgenden Link können Sie Ihr Passwort zurücksetzen:',
    resetUrl,
    '',
    `Der Link ist ${validMinutes} Minuten gültig und kann nur einmal verwendet werden.`,
    'Falls Sie diese Anfrage nicht gestellt haben, können Sie diese E-Mail ignorieren.',
  ].join('\n');
  return { subject, html, text };
}

function verifyEmailMail({ firstName, verifyUrl, validHours }) {
  const subject = 'Bitte bestätige deine E-Mail-Adresse – skillXchange';
  const html = layout(`
    <h2 style="margin-top: 0;">Willkommen bei skillXchange</h2>
    <p>Hallo ${escapeHtml(firstName)},</p>
    <p>Bitte bestätige deine E-Mail-Adresse. Danach kannst du Inserate veröffentlichen.</p>
    <p>${button(verifyUrl, 'E-Mail-Adresse bestätigen')}</p>
    <p>Der Link ist ${validHours} Stunden gültig. Falls du dich nicht registriert hast, kannst du diese E-Mail ignorieren.</p>
  `);
  const text = [
    `Hallo ${firstName},`,
    '',
    'Bitte bestätige deine E-Mail-Adresse über folgenden Link:',
    verifyUrl,
    '',
    `Der Link ist ${validHours} Stunden gültig.`,
  ].join('\n');
  return { subject, html, text };
}

module.exports = { escapeHtml, contactRequestMail, passwordResetMail, verifyEmailMail };
