// Löschfristen (Datenminimierung nach revDSG). Werte bei Bedarf anpassen und in der
// Datenschutzerklärung entsprechend nennen.
const RETENTION = {
  tokenGraceDays: 1, // abgelaufene/benutzte Reset- und Bestätigungs-Tokens
  contactRequestsDays: 90, // Kopie der Kontaktanfragen (Missbrauchsschutz); Original ging per Mail
  deletedListingsDays: 30, // Soft-gelöschte Inserate, danach endgültig
  unverifiedUsersDays: 30, // nie bestätigte Konten ohne Inserate
};

const DAY_MS = 24 * 60 * 60 * 1000;

async function allDocs(db, collection) {
  return (await db.collection(collection).get()).docs;
}

async function deleteDocs(db, docs) {
  for (let i = 0; i < docs.length; i += 400) {
    const batch = db.batch();
    docs.slice(i, i + 400).forEach(doc => batch.delete(doc.ref));
    await batch.commit();
  }
}

const olderThan = (iso, cutoff) => Boolean(iso) && new Date(iso).getTime() < cutoff;

/**
 * Ermittelt (und löscht mit apply: true) Daten, deren Aufbewahrungsfrist abgelaufen ist.
 * deleteImages(listingId) entfernt die Bilddateien eines Inserats aus dem Storage.
 * Gibt die Anzahl betroffener Einträge pro Kategorie zurück.
 */
async function runCleanup(db, { now = new Date(), apply = false, deleteImages = async () => {} } = {}) {
  const t = now.getTime();
  const report = {};

  // Tokens: abgelaufen oder benutzt, plus Kulanzfrist
  const tokenCutoff = t - RETENTION.tokenGraceDays * DAY_MS;
  for (const collection of ['passwordResetTokens', 'emailVerificationTokens']) {
    const docs = (await allDocs(db, collection)).filter(doc => {
      const d = doc.data();
      return olderThan(d.expiresAt, t) || (d.used && olderThan(d.createdAt, tokenCutoff));
    });
    report[collection] = docs.length;
    if (apply) await deleteDocs(db, docs);
  }

  // Kontaktanfragen
  const contactCutoff = t - RETENTION.contactRequestsDays * DAY_MS;
  const oldContacts = (await allDocs(db, 'contactRequests')).filter(doc => olderThan(doc.data().createdAt, contactCutoff));
  report.contactRequests = oldContacts.length;
  if (apply) await deleteDocs(db, oldContacts);

  // Soft-gelöschte Inserate endgültig entfernen (inkl. eventuell verbliebener Bilddateien)
  const listingCutoff = t - RETENTION.deletedListingsDays * DAY_MS;
  const listings = await allDocs(db, 'listings');
  const oldDeleted = listings.filter(doc => doc.data().status === 'deleted' && olderThan(doc.data().updatedAt, listingCutoff));
  report.deletedListings = oldDeleted.length;
  if (apply) {
    for (const doc of oldDeleted) await deleteImages(doc.id);
    await deleteDocs(db, oldDeleted);
  }

  // Nie bestätigte Konten ohne Inserate (Altkonten ohne Feld gelten als bestätigt)
  const userCutoff = t - RETENTION.unverifiedUsersDays * DAY_MS;
  const owners = new Set(listings.map(doc => doc.data().ownerId));
  const staleUsers = (await allDocs(db, 'users')).filter(doc => {
    const u = doc.data();
    return u.emailVerified === false && olderThan(u.createdAt, userCutoff) && !owners.has(doc.id);
  });
  report.unverifiedUsers = staleUsers.length;
  if (apply && staleUsers.length) {
    const ids = new Set(staleUsers.map(doc => doc.id));
    const tokens = [];
    for (const collection of ['passwordResetTokens', 'emailVerificationTokens']) {
      tokens.push(...(await allDocs(db, collection)).filter(doc => ids.has(doc.data().userId)));
    }
    await deleteDocs(db, tokens);
    await deleteDocs(db, staleUsers);
  }

  return report;
}

module.exports = { runCleanup, RETENTION };
