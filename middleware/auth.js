const jwt = require('jsonwebtoken');

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ error: 'No autorizado' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, 'secretkey');
    req.user = decoded; // ✅ guardamos user
    next();
  } catch {
    res.status(401).json({ error: 'Token inválido' });
  }
}

module.exports = authMiddleware;