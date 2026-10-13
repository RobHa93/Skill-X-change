const { randomUUID } = require('crypto');
const { getDb } = require('../config/firebase');
const { sendMail } = require('../config/mailer');
const { contactRequestMail } = require('../utils/email-templates');

const SUCCESS_MESSAGE = 'Ihre Anfrage wurde erfolgreich gesendet.';
const MAX_PER_SENDER_AND_LISTING = 3;
const MAX_PER_LISTING = 30;
const WINDOW_MS = 24 * 60 * 60 * 1000;

async function sendContactRequest(req, res, next) {
  try {
    // Honeypot: für Menschen unsichtbares Feld. Bots füllen es aus → scheinbarer Erfolg, nichts passiert.
    if (req.body.website) {
      return res.json({ message: SUCCESS_MESSAGE });
    }

    const db = getDb();
    const { id: listingId } = req.params;
    const { senderName, senderEmail, message } = req.body;

    const listingDoc = await db.collection('listings').doc(listingId).get();
    if (!listingDoc.exists || listingDoc.data().status !== 'active') {
      return res.status(404).json({ error: 'Inserat nicht gefunden.' });
    }
    const listing = listingDoc.data();

    // Empfänger ist immer die Konto-E-Mail des Anbieters – nie eine frei eingegebene Adresse
    const ownerDoc = await db.collection('users').doc(listing.ownerId).get();
    const owner = ownerDoc.exists ? ownerDoc.data() : null;
    if (!owner || owner.isBlocked || !owner.email) {
      return res.status(404).json({ error: 'Inserat nicht gefunden.' });
    }

    // Limits pro Inserat und Absender (zusätzlich zum IP-Rate-Limit der Route)
    const since = Date.now() - WINDOW_MS;
    const recent = (await db.collection('contactRequests').where('listingId', '==', listingId).get())
      .docs.map(d => d.data())
      .filter(r => new Date(r.createdAt).getTime() > since && r.status !== 'failed');
    if (recent.filter(r => r.senderEmail === senderEmail).length >= MAX_PER_SENDER_AND_LISTING) {
      return res.status(429).json({ error: 'Sie haben diesem Anbieter bereits mehrere Anfragen gesendet. Bitte warten Sie auf eine Antwort.' });
    }
    if (recent.length >= MAX_PER_LISTING) {
      return res.status(429).json({ error: 'Für dieses Inserat sind gerade sehr viele Anfragen eingegangen. Bitte versuchen Sie es später erneut.' });
    }

    const requestId = randomUUID();
    const requestRef = db.collection('contactRequests').doc(requestId);
    await requestRef.set({
      id: requestId,
      listingId,
      ownerId: listing.ownerId,
      senderName,
      senderEmail,
      message,
      createdAt: new Date().toISOString(),
      status: 'new',
    });

    const mail = contactRequestMail({ listingTitle: listing.title, senderName, senderEmail, message });
    try {
      await sendMail({ to: owner.email, replyTo: senderEmail, ...mail });
    } catch (mailErr) {
      console.error(`[Contact] Zustellung für Anfrage ${requestId} fehlgeschlagen:`, mailErr.message);
      await requestRef.update({ status: 'failed' });
      return res.status(502).json({ error: 'Die Anfrage konnte gerade nicht zugestellt werden. Bitte versuchen Sie es später erneut.' });
    }

    await requestRef.update({ status: 'sent' });
    return res.json({ message: SUCCESS_MESSAGE });
  } catch (err) {
    next(err);
  }
}

module.exports = { sendContactRequest };
