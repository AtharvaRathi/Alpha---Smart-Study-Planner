import { Router } from 'express';
import { AuthController } from '../controllers/authController';
import { validateRequest, userSchemas } from '../middleware/validation';
import { authLimiter, passwordResetLimiter } from '../middleware/rateLimit';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// Public routes
router.post('/register',
  authLimiter,
  validateRequest(userSchemas.register),
  AuthController.register
);

router.post('/login',
  authLimiter,
  validateRequest(userSchemas.login),
  AuthController.login
);

router.post('/refresh',
  AuthController.refreshToken
);

router.post('/forgot-password',
  passwordResetLimiter,
  validateRequest(userSchemas.forgotPassword),
  AuthController.forgotPassword
);

router.post('/reset-password',
  validateRequest(userSchemas.resetPassword),
  AuthController.resetPassword
);

// Protected routes
router.use(authenticateToken); // All routes below require authentication

router.post('/logout', AuthController.logout);

router.get('/me', AuthController.getProfile);
router.get('/profile', AuthController.getProfile);

router.put('/profile',
  validateRequest(userSchemas.updateProfile),
  AuthController.updateProfile
);

router.put('/change-password',
  validateRequest(userSchemas.changePassword),
  AuthController.changePassword
);

export default router;
