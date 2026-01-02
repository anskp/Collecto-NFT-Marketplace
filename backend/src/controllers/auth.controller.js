const bcrypt = require('bcryptjs');
const { prisma } = require('../config/database');
const { generateToken } = require('../middleware/auth.middleware');
const { logger } = require('../utils/logger.util');
const walletService = require('../services/wallet.service');

class AuthController {
  /**
   * Register a new user
   */
  async register(req, res) {
    try {
      const { username, email, password } = req.body;

      // Validate input
      if (!username || !email || !password) {
        return res.status(400).json({
          success: false,
          message: 'Username, email, and password are required'
        });
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid email format'
        });
      }

      // Validate password strength
      if (password.length < 6) {
        return res.status(400).json({
          success: false,
          message: 'Password must be at least 6 characters long'
        });
      }

      // Check if user already exists
      const existingUser = await prisma.user.findFirst({
        where: {
          OR: [
            { email: email.toLowerCase() },
            { username: username.toLowerCase() }
          ]
        }
      });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: 'User with this email or username already exists'
        });
      }

      // Hash password
      const saltRounds = 12;
      const hashedPassword = await bcrypt.hash(password, saltRounds);

      // Create user
      const user = await prisma.user.create({
        data: {
          username: username.toLowerCase(),
          email: email.toLowerCase(),
          password: hashedPassword
        },
        select: {
          id: true,
          username: true,
          email: true,
          createdAt: true,
          updatedAt: true
        }
      });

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

      // Generate JWT token
      const token = generateToken({ userId: user.id });

      // Log successful registration
      logger.info('User registered successfully', { 
        userId: user.id, 
        username: user.username,
        email: user.email 
      });

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: {
          user,
          token,
          wallets: walletData?.wallets || null,
          mnemonic: walletData?.mnemonic || null,
          walletWarning: walletData?.warning || null
        }
      });

    } catch (error) {
      logger.error('Registration error', { error: error.message, stack: error.stack });
      res.status(500).json({
        success: false,
        message: 'Internal server error during registration'
      });
    }
  }

  /**
   * Login user
   */
  async login(req, res) {
    try {
      const { email, password } = req.body;

      // Validate input
      if (!email || !password) {
        return res.status(400).json({
          success: false,
          message: 'Email and password are required'
        });
      }

      // Find user by email
      const user = await prisma.user.findUnique({
        where: { email: email.toLowerCase() },
        select: {
          id: true,
          username: true,
          email: true,
          password: true,
          createdAt: true,
          updatedAt: true
        }
      });

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password'
        });
      }

      // Verify password
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password'
        });
      }

      // Get user wallets
      const wallets = await walletService.getUserWallets(user.id);

      // Generate JWT token
      const token = generateToken({ userId: user.id });

      // Remove password from response
      const { password: _, ...userWithoutPassword } = user;

      // Log successful login
      logger.info('User logged in successfully', { 
        userId: user.id, 
        username: user.username,
        email: user.email 
      });

      res.status(200).json({
        success: true,
        message: 'Login successful',
        data: {
          user: userWithoutPassword,
          token,
          wallets
        }
      });

    } catch (error) {
      logger.error('Login error', { error: error.message, stack: error.stack });
      res.status(500).json({
        success: false,
        message: 'Internal server error during login'
      });
    }
  }

  /**
   * Get current user profile
   */
  async getProfile(req, res) {
    try {
      const userId = req.user.id;

      // Get user with wallets
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          username: true,
          email: true,
          createdAt: true,
          updatedAt: true
        }
      });

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      // Get user wallets
      const wallets = await walletService.getUserWallets(userId);

      res.status(200).json({
        success: true,
        data: {
          user,
          wallets
        }
      });

    } catch (error) {
      logger.error('Get profile error', { error: error.message, userId: req.user?.id });
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Update user profile
   */
  async updateProfile(req, res) {
    try {
      const userId = req.user.id;
      const { username, email } = req.body;

      // Validate input
      if (!username && !email) {
        return res.status(400).json({
          success: false,
          message: 'At least one field (username or email) is required'
        });
      }

      // Check if username or email already exists (excluding current user)
      if (username || email) {
        const existingUser = await prisma.user.findFirst({
          where: {
            AND: [
              { id: { not: userId } },
            ],
            OR: [
              username ? { username: username.toLowerCase() } : {},
              email ? { email: email.toLowerCase() } : {}
            ].filter(condition => Object.keys(condition).length > 0)
          }
        });

        if (existingUser) {
          return res.status(409).json({
            success: false,
            message: 'Username or email already exists'
          });
        }
      }

      // Update user
      const updateData = {};
      if (username) updateData.username = username.toLowerCase();
      if (email) updateData.email = email.toLowerCase();

      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: updateData,
        select: {
          id: true,
          username: true,
          email: true,
          createdAt: true,
          updatedAt: true
        }
      });

      logger.info('User profile updated', { userId, updateData });

      res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        data: { user: updatedUser }
      });

    } catch (error) {
      logger.error('Update profile error', { error: error.message, userId: req.user?.id });
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Change password
   */
  async changePassword(req, res) {
    try {
      const userId = req.user.id;
      const { currentPassword, newPassword } = req.body;

      // Validate input
      if (!currentPassword || !newPassword) {
        return res.status(400).json({
          success: false,
          message: 'Current password and new password are required'
        });
      }

      if (newPassword.length < 6) {
        return res.status(400).json({
          success: false,
          message: 'New password must be at least 6 characters long'
        });
      }

      // Get user with password
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { password: true }
      });

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      // Verify current password
      const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
      if (!isCurrentPasswordValid) {
        return res.status(401).json({
          success: false,
          message: 'Current password is incorrect'
        });
      }

      // Hash new password
      const saltRounds = 12;
      const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds);

      // Update password
      await prisma.user.update({
        where: { id: userId },
        data: { password: hashedNewPassword }
      });

      logger.info('User password changed', { userId });

      res.status(200).json({
        success: true,
        message: 'Password changed successfully'
      });

    } catch (error) {
      logger.error('Change password error', { error: error.message, userId: req.user?.id });
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Logout user (client-side token removal)
   */
  async logout(req, res) {
    try {
      logger.info('User logged out', { userId: req.user?.id });
      
      res.status(200).json({
        success: true,
        message: 'Logged out successfully'
      });
    } catch (error) {
      logger.error('Logout error', { error: error.message });
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
}

module.exports = new AuthController();
