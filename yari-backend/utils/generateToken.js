import jwt from 'jsonwebtoken';

export function generateToken(userId, role) {
  return jwt.sign(
    { id: userId.toString(), role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );
}
