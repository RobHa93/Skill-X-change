// Öffentlich sichtbarer Anbietername: Vorname + Initial des Nachnamens (z. B. "Olga O.").
// Der volle Nachname wird nie öffentlich ausgeliefert. Gewerbe zeigen zusätzlich ihren Firmennamen.
function publicDisplayName(user) {
  if (!user) return 'Anbieter';
  const parts = String(user.displayName || '').trim().split(/\s+/).filter(Boolean);
  const first = (user.firstName || parts[0] || '').trim();
  const last = (user.lastName || parts.slice(1).join(' ') || '').trim();
  if (!first) return 'Anbieter';
  return last ? `${first} ${last.charAt(0).toUpperCase()}.` : first;
}

module.exports = { publicDisplayName };
