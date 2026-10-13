// Berechtigungsrolle (role) ist getrennt vom Kontotyp (userType: private | business).
// Übergang: Ältere Admin-Konten haben noch userType 'admin' statt role 'admin'.
// Nach Ausführen von scripts/migrate-roles.js kann der Fallback entfernt werden.
const ROLES = ['user', 'admin'];
const USER_TYPES = ['private', 'business'];

function isAdminUser(user) {
  return user?.role === 'admin' || user?.userType === 'admin';
}

module.exports = { ROLES, USER_TYPES, isAdminUser };
