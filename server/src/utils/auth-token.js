const jwt = require('jsonwebtoken');

// Das Token enthält bewusst keine Rolle: Berechtigungen werden pro Request aus der DB gelesen.
// tv (tokenVersion) erlaubt es, alle bestehenden Sitzungen eines Benutzers zu beenden.
function signToken(user) {
  return jwt.sign(
    { userId: user.id, tv: user.tokenVersion ?? 0 },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' },
  );
}

module.exports = { signToken };
