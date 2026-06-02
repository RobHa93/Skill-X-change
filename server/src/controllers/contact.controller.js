const { v4: uuidv4 } = require('uuid');
const xss = require('xss');
const { getDb } = require('../config/firebase');
const { sendMail } = require('../config/mailer');

async function sendContactRequest(req, res, next) {
  try {
    const db = getDb();
    const { id: listingId } = req.params;
    const { senderName, senderEmail, message } = req.body;

    const listingDoc = await db.collection('listings').doc(listingId).get();
    if (!listingDoc.exists || listingDoc.data().status !== 'active') {
      return res.status(404).json({ error: 'Inserat nicht gefunden.' });
    }
    const listing = listingDoc.data();

    const ownerDoc = await db.collection('users').doc(listing.ownerId).get();
    const owner = ownerDoc.data();

    // Save contact request
    const requestId = uuidv4();
    await db.collection('contactRequests').doc(requestId).set({
      id: requestId,
      listingId,
      senderName: xss(senderName),
      senderEmail: senderEmail.toLowerCase(),
      message: xss(message),
      createdAt: new Date().toISOString(),
      status: 'new',
    });

    // Notify listing owner
    const contactEmail = listing.contactEmail || owner.email;
    await sendMail({
      to: contactEmail,
      subject: `Neue Anfrage für Ihr Inserat: ${listing.title}`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Neue Kontaktanfrage</h2>
          <p>Jemand hat Interesse an Ihrem Inserat <strong>${xss(listing.title)}</strong>.</p>
          <hr>
          <p><strong>Von:</strong> ${xss(senderName)} (${senderEmail})</p>
          <p><strong>Nachricht:</strong></p>
          <p>${xss(message).replace(/\n/g, '<br>')}</p>
          <hr>
          <p>Bitte antworten Sie direkt per E-Mail an: <a href="mailto:${senderEmail}">${senderEmail}</a></p>
          <p style="font-size:12px;color:#666;">skillXchange – Plattform für Dienstleistungen und Vermietungen</p>
        </div>
      `,
    });

    return res.json({ message: 'Ihre Anfrage wurde erfolgreich gesendet.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { sendContactRequest };
