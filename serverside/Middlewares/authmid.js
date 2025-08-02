import jwt from 'jsonwebtoken';

export function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    console.warn("Auth Middleware: No token provided. Access denied.");
    return res.status(401).json({ message: 'Access denied. No token provided.' });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    console.log('Auth Middleware: Token authenticated. User ID:', req.user.id);
    next();
  } catch (error) {
    console.error('Auth Middleware: JWT verification failed:', error.message);
    return res.status(403).json({ message: 'Invalid or expired token' });
  }
}

export const verifyAddressExists = (req, res, next) => {
    console.log("Dummy verifyAddressExists middleware called.");
    next();
};

export const validatePaymentRequest = (req, res, next) => {
    console.log("Dummy validatePaymentRequest middleware called.");
    next();
};