// Konten ohne emailVerified-Feld stammen aus der Zeit vor der E-Mail-Bestätigung und gelten als bestätigt.
function isEmailVerified(user) {
  return user?.emailVerified !== false;
}

module.exports = { isEmailVerified };
