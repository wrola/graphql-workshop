import 'dotenv/config';
import jwt from 'jsonwebtoken';

const role = process.argv[2] || 'admin';
const secret = process.env.JWT_SECRET;

if (!secret) {
  console.error('JWT_SECRET environment variable is required');
  console.error('Add JWT_SECRET to your .env file');
  process.exit(1);
}

const validRoles = ['admin', 'user', 'guest'];
if (!validRoles.includes(role)) {
  console.error(`Invalid role: ${role}`);
  console.error(`Valid roles: ${validRoles.join(', ')}`);
  process.exit(1);
}

const token = jwt.sign(
  { sub: 'user-1', email: 'test@example.com', role },
  secret,
  { expiresIn: '1h' }
);

console.log(`Generated ${role} token (expires in 1 hour):\n`);
console.log(token);
