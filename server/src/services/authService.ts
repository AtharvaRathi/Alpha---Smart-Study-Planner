import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { User } from '../models/User';
import { RefreshToken } from '../models/RefreshToken';
import { logger } from '../config/logger';

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export class AuthService {
  private static readonly ACCESS_TOKEN_EXPIRY = '15m';
  private static readonly REFRESH_TOKEN_EXPIRY = '7d';

  static async register(userData: {
    name: string;
    email: string;
    password: string;
  }): Promise<{ user: any; tokens: TokenPair }> {
    const { name, email, password } = userData;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new Error('User already exists with this email');
    }

    // Create user
    const user = new User({
      name,
      email,
      passwordHash: password // Will be hashed by pre-save middleware
    });

    await user.save();

    // Generate tokens
    const tokens = await this.generateTokens(user._id.toString());

    // Store refresh token
    await this.storeRefreshToken(user._id.toString(), tokens.refreshToken);

    logger.info(`User registered: ${email}`);

    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        preferences: user.preferences,
        streak: user.streak
      },
      tokens
    };
  }

  static async login(credentials: {
    email: string;
    password: string;
  }): Promise<{ user: any; tokens: TokenPair }> {
    const { email, password } = credentials;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Check password
    const isValidPassword = await user.comparePassword(password);
    if (!isValidPassword) {
      throw new Error('Invalid credentials');
    }

    // Update streak
    await this.updateStreak(user);

    // Generate tokens
    const tokens = await this.generateTokens(user._id.toString());

    // Store refresh token
    await this.storeRefreshToken(user._id.toString(), tokens.refreshToken);

    logger.info(`User logged in: ${email}`);

    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        preferences: user.preferences,
        streak: user.streak
      },
      tokens
    };
  }

  static async refreshAccessToken(refreshToken: string): Promise<TokenPair> {
    try {
      const jwtRefreshSecret = process.env.JWT_REFRESH_SECRET;
      if (!jwtRefreshSecret) {
        throw new Error('JWT_REFRESH_SECRET not configured');
      }

      // Verify refresh token
      const decoded = jwt.verify(refreshToken, jwtRefreshSecret) as { userId: string; tokenId: string };

      // Check if refresh token exists in database
      const storedToken = await RefreshToken.findOne({
        _id: decoded.tokenId,
        userId: decoded.userId,
        token: refreshToken
      });

      if (!storedToken || storedToken.expiresAt < new Date()) {
        throw new Error('Invalid refresh token');
      }

      // Generate new tokens
      const tokens = await this.generateTokens(decoded.userId);

      // Update stored refresh token
      storedToken.token = tokens.refreshToken;
      storedToken.expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
      await storedToken.save();

      return tokens;
    } catch (error) {
      logger.error('Refresh token error:', error);
      throw new Error('Invalid refresh token');
    }
  }

  static async logout(userId: string, refreshToken?: string): Promise<void> {
    if (refreshToken) {
      // Remove specific refresh token
      await RefreshToken.findOneAndDelete({
        userId,
        token: refreshToken
      });
    } else {
      // Remove all refresh tokens for user
      await RefreshToken.deleteMany({ userId });
    }

    logger.info(`User logged out: ${userId}`);
  }

  static async generateTokens(userId: string): Promise<TokenPair> {
    const jwtAccessSecret = process.env.JWT_ACCESS_SECRET;
    const jwtRefreshSecret = process.env.JWT_REFRESH_SECRET;

    if (!jwtAccessSecret || !jwtRefreshSecret) {
      throw new Error('JWT secrets not configured');
    }

    const accessToken = jwt.sign(
      { userId },
      jwtAccessSecret,
      { expiresIn: this.ACCESS_TOKEN_EXPIRY }
    );

    const refreshToken = jwt.sign(
      { userId, tokenId: this.generateTokenId() },
      jwtRefreshSecret,
      { expiresIn: this.REFRESH_TOKEN_EXPIRY }
    );

    return { accessToken, refreshToken };
  }

  private static async storeRefreshToken(userId: string, refreshToken: string): Promise<void> {
    const jwtRefreshSecret = process.env.JWT_REFRESH_SECRET;
    if (!jwtRefreshSecret) {
      throw new Error('JWT_REFRESH_SECRET not configured');
    }

    const decoded = jwt.verify(refreshToken, jwtRefreshSecret) as { tokenId: string };

    const tokenDoc = new RefreshToken({
      userId,
      token: refreshToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      userAgent: '', // Will be set by controller
      ip: '' // Will be set by controller
    });

    await tokenDoc.save();
  }

  private static async updateStreak(user: any): Promise<void> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const lastActiveDate = user.streak.lastActiveDate;
    if (lastActiveDate) {
      lastActiveDate.setHours(0, 0, 0, 0);
    }

    if (!lastActiveDate || lastActiveDate.getTime() !== today.getTime()) {
      // New day of activity
      if (lastActiveDate && (today.getTime() - lastActiveDate.getTime()) === (24 * 60 * 60 * 1000)) {
        // Consecutive day
        user.streak.current += 1;
      } else if (!lastActiveDate || (today.getTime() - lastActiveDate.getTime()) > (24 * 60 * 60 * 1000)) {
        // First day or gap in streak
        user.streak.current = 1;
      }

      // Update longest streak
      if (user.streak.current > user.streak.longest) {
        user.streak.longest = user.streak.current;
      }

      user.streak.lastActiveDate = today;
      await user.save();
    }
  }

  private static generateTokenId(): string {
    return require('crypto').randomBytes(16).toString('hex');
  }
}
