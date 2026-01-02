const { prisma } = require('../config/database');
const { generateToken } = require('../middleware/auth.middleware');
const { logger, logAudit } = require('../utils/logger.util');
const { AUDIT_ACTIONS } = require('../config/constants');
const walletService = require('./wallet.service');

class UserService {
  async register(userData) {
    try {
      const { username, email, password } = userData;

      const existingUser = await User.findOne({
        where: {
          [require('sequelize').Op.or]: [{ email }, { username }],
        },
      });

      if (existingUser) {
        throw new Error('User with this email or username already exists');
      }

      const user = await User.create({
        username,
        email,
        password,
      });

      await AuditLog.create({
        action: AUDIT_ACTIONS.USER_REGISTERED,
        userId: user.id,
        resourceType: 'User',
        resourceId: user.id,
        details: { username, email },
        success: true,
      });

      logger.info('User registered', { userId: user.id, username });

      // Create wallets for the new user
      let walletData = null;
      try {
        walletData = await walletService.createUserWallets(user.id);
        logger.info('Wallets created for new user', { userId: user.id });
      } catch (walletError) {
        logger.error('Failed to create wallets for new user', { 
          userId: user.id, 
          error: walletError.message 
        });
        // Don't fail registration if wallet creation fails
      }

      const token = generateToken({ userId: user.id });

      return {
        user: user.getPublicProfile(),
        token,
        wallets: walletData?.wallets || null,
        mnemonic: walletData?.mnemonic || null,
        walletWarning: walletData?.warning || null,
      };
    } catch (error) {
      logger.error('User registration error', { error: error.message });
      throw error;
    }
  }

  async login(email, password) {
    try {
      const user = await User.findOne({ where: { email } });

      if (!user) {
        throw new Error('Invalid email or password');
      }

      const isPasswordValid = await user.comparePassword(password);

      if (!isPasswordValid) {
        throw new Error('Invalid email or password');
      }

      if (!user.isActive) {
        throw new Error('Account is deactivated');
      }

      await user.update({ lastLoginAt: new Date() });

      const token = generateToken({ userId: user.id });

      logger.info('User logged in', { userId: user.id, email });

      return {
        user: user.getPublicProfile(),
        token,
      };
    } catch (error) {
      logger.error('User login error', { error: error.message });
      throw error;
    }
  }

  async getUserProfile(userId) {
    try {
      const user = await User.findByPk(userId);

      if (!user) {
        throw new Error('User not found');
      }

      return user.getPublicProfile();
    } catch (error) {
      logger.error('Get user profile error', { error: error.message, userId });
      throw error;
    }
  }

  async updateProfile(userId, updates) {
    try {
      const user = await User.findByPk(userId);

      if (!user) {
        throw new Error('User not found');
      }

      const allowedUpdates = ['username', 'profileImage', 'bio'];
      const filteredUpdates = {};

      Object.keys(updates).forEach(key => {
        if (allowedUpdates.includes(key)) {
          filteredUpdates[key] = updates[key];
        }
      });

      await user.update(filteredUpdates);

      logger.info('User profile updated', { userId });

      return user.getPublicProfile();
    } catch (error) {
      logger.error('Update profile error', { error: error.message, userId });
      throw error;
    }
  }
}

module.exports = new UserService();