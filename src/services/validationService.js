import { body } from 'express-validator';

export const loginSchema = [
  body('email').isEmail().withMessage('Enter a valid email address.'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters.'),
];

export const registerSchema = [
  body('name').trim().notEmpty().withMessage('Name is required.'),
  body('email').isEmail().withMessage('Enter a valid email address.'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters.')
    .matches(/[A-Z]/)
    .withMessage('Include at least one uppercase letter in your password.')
    .matches(/[0-9]/)
    .withMessage('Include at least one number in your password.'),
  body('role').isIn(['patient', 'professional']).withMessage('Choose a valid role.'),
];
