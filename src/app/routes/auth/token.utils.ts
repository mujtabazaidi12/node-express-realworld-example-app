import * as jwt from 'jsonwebtoken';

const secret = (): string => {
  const value = process.env.JWT_SECRET;
  if (!value) {
    throw new Error('JWT_SECRET is not set');
  }
  return value;
};

const generateToken = (id: number): string =>
  jwt.sign({ user: { id } }, secret(), {
    expiresIn: '60d',
  });

export default generateToken;
