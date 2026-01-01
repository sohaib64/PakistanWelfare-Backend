import express from 'express';
import { signup, login, getMe } from '../controllers/authController.js';
import { signupValidation, loginValidation } from '../validators/authValidator.js';
import { validate } from '../middleware/validationMiddleware.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.post('/signup', signupValidation, validate, signup);
router.post('/login', loginValidation, validate, login);

// Protected routes
router.get('/me', authenticate, getMe);

export default router;
