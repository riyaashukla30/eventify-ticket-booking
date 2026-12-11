import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AppError } from '../errors.js';
import type { Role, User, UserRepository } from '../repositories/userRepository.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 6;

export interface TokenPayload {
  userId: number;
  role: Role;
}

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

/** Registration, login and token handling. */
export class AuthService {
  constructor(
    private readonly users: UserRepository,
    private readonly jwtSecret: string,
  ) {}

  register(input: Record<string, unknown>) {
    const name = text(input.name);
    const email = text(input.email).toLowerCase();
    const password = typeof input.password === 'string' ? input.password : '';

    if (!name) throw new AppError(400, 'Name is required');
    if (!EMAIL_PATTERN.test(email)) throw new AppError(400, 'A valid email is required');
    if (password.length < MIN_PASSWORD_LENGTH) {
      throw new AppError(400, `Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
    }
    if (this.users.findByEmail(email)) throw new AppError(409, 'This email is already registered');

    // The role is fixed here, so nobody can register themselves as an admin.
    return this.session(this.createUser(name, email, password, 'user'));
  }

  login(input: Record<string, unknown>) {
    const user = this.users.findByEmail(text(input.email).toLowerCase());
    const password = typeof input.password === 'string' ? input.password : '';

    // One message for both cases, so attackers cannot discover which emails exist.
    if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
      throw new AppError(401, 'Invalid email or password');
    }
    return this.session(user);
  }

  /** Creates the admin account on first start. Safe to call repeatedly. */
  ensureAdmin({ email, password }: { email: string; password: string }) {
    const normalised = email.toLowerCase();
    if (!this.users.findByEmail(normalised)) this.createUser('Admin', normalised, password, 'admin');
  }

  verifyToken(token: string): TokenPayload {
    try {
      return jwt.verify(token, this.jwtSecret) as TokenPayload;
    } catch {
      throw new AppError(401, 'Invalid or expired token');
    }
  }

  private createUser(name: string, email: string, password: string, role: Role) {
    return this.users.create({ name, email, role, passwordHash: bcrypt.hashSync(password, 10) });
  }

  private session({ id, name, email, role }: User) {
    const payload: TokenPayload = { userId: id, role };
    const token = jwt.sign(payload, this.jwtSecret, { expiresIn: '1d' });
    return { token, user: { id, name, email, role } };
  }
}
