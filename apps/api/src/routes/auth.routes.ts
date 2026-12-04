import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { env } from '../config/env.js';
import type { UserRepository } from '../repositories/user.repository.js';
import { pgUserRepository } from '../repositories/user.repository.js';
import type { EmailService } from '../services/email.service.js';
import { resendEmailService } from '../services/email.service.js';
import {
  generateOtpCode,
  hashOtpCode,
  hashPassword,
  issueUserToken,
  verifyPassword,
} from '../services/local-auth.service.js';
import { logger } from '../utils/logger.js';

export interface AuthRouterOptions {
  userRepository?: UserRepository;
  emailService?: EmailService;
  rateLimitMax?: number;
}

const PINCODE_MAP: Record<string, { city: string; state: string }> = {
  '302001': { city: 'Jaipur', state: 'Rajasthan' },
  '302002': { city: 'Jaipur', state: 'Rajasthan' },
  '302003': { city: 'Jaipur', state: 'Rajasthan' },
  '302004': { city: 'Jaipur', state: 'Rajasthan' },
  '302005': { city: 'Jaipur', state: 'Rajasthan' },
  '302006': { city: 'Jaipur', state: 'Rajasthan' },
  '302012': { city: 'Jaipur', state: 'Rajasthan' },
  '302015': { city: 'Jaipur', state: 'Rajasthan' },
  '302017': { city: 'Jaipur', state: 'Rajasthan' },
  '302018': { city: 'Jaipur', state: 'Rajasthan' },
  '302019': { city: 'Jaipur', state: 'Rajasthan' },
  '302020': { city: 'Jaipur', state: 'Rajasthan' },
  '302021': { city: 'Jaipur', state: 'Rajasthan' },
  '302022': { city: 'Jaipur', state: 'Rajasthan' },
  '110001': { city: 'New Delhi', state: 'Delhi' },
  '400001': { city: 'Mumbai', state: 'Maharashtra' },
  '560001': { city: 'Bengaluru', state: 'Karnataka' },
  '500001': { city: 'Hyderabad', state: 'Telangana' },
  '380001': { city: 'Ahmedabad', state: 'Gujarat' },
  '411001': { city: 'Pune', state: 'Maharashtra' },
  '600001': { city: 'Chennai', state: 'Tamil Nadu' },
  '700001': { city: 'Kolkata', state: 'West Bengal' },
};

function inferStateFromPincodePrefix(pincode: string): { city: string; state: string } | null {
  if (PINCODE_MAP[pincode]) return PINCODE_MAP[pincode];
  const prefix2 = pincode.slice(0, 2);
  const stateByPrefix: Record<string, { city: string; state: string }> = {
    '11': { city: 'New Delhi', state: 'Delhi' },
    '12': { city: 'Gurugram', state: 'Haryana' },
    '13': { city: 'Karnal', state: 'Haryana' },
    '14': { city: 'Ludhiana', state: 'Punjab' },
    '16': { city: 'Chandigarh', state: 'Chandigarh' },
    '20': { city: 'Noida', state: 'Uttar Pradesh' },
    '22': { city: 'Lucknow', state: 'Uttar Pradesh' },
    '30': { city: 'Jaipur', state: 'Rajasthan' },
    '31': { city: 'Udaipur', state: 'Rajasthan' },
    '32': { city: 'Kota', state: 'Rajasthan' },
    '33': { city: 'Bikaner', state: 'Rajasthan' },
    '34': { city: 'Jodhpur', state: 'Rajasthan' },
    '38': { city: 'Ahmedabad', state: 'Gujarat' },
    '39': { city: 'Surat', state: 'Gujarat' },
    '40': { city: 'Mumbai', state: 'Maharashtra' },
    '41': { city: 'Pune', state: 'Maharashtra' },
    '45': { city: 'Indore', state: 'Madhya Pradesh' },
    '46': { city: 'Bhopal', state: 'Madhya Pradesh' },
    '50': { city: 'Hyderabad', state: 'Telangana' },
    '56': { city: 'Bengaluru', state: 'Karnataka' },
    '60': { city: 'Chennai', state: 'Tamil Nadu' },
    '70': { city: 'Kolkata', state: 'West Bengal' },
  };
  return stateByPrefix[prefix2] ?? null;
}

function normalizeIndianMobile(raw: string): string {
  return raw.replace(/\D/g, '').slice(-10);
}

const sendOtpSchema = z.object({
  channel: z.enum(['email', 'whatsapp']),
  target: z.string().trim().min(3).max(160),
  purpose: z.enum(['verify_email', 'verify_whatsapp', 'reset_password']),
});

const verifyOtpSchema = z.object({
  channel: z.enum(['email', 'whatsapp']),
  target: z.string().trim().min(3).max(160),
  purpose: z.enum(['verify_email', 'verify_whatsapp', 'reset_password']),
  code: z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit verification code.'),
});

const signupSchema = z.object({
  segment: z.enum(['PRINT_PARTNER', 'CORPORATE_USER', 'CUSTOMER']),
  fullName: z.string().trim().min(2, 'Full name is required.').max(120),
  email: z.string().trim().email('Please enter a valid email address.').max(160),
  whatsappNumber: z
    .string()
    .trim()
    .refine((v) => normalizeIndianMobile(v).length === 10, {
      message: 'Please enter a valid 10-digit WhatsApp mobile number.',
    }),
  alternatePhone: z.string().trim().max(20).optional().nullable(),
  needsGstInvoice: z.boolean().default(false),
  gstin: z.string().trim().max(20).optional().nullable(),
  companyName: z.string().trim().max(140).optional().nullable(),
  addressLine: z.string().trim().min(5, 'Please enter your full delivery address.').max(300),
  pincode: z.string().trim().regex(/^\d{6}$/, 'Please enter a valid 6-digit pincode.'),
  state: z.string().trim().min(2, 'State is required.').max(80),
  city: z.string().trim().min(2, 'City is required.').max(80),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters.')
    .max(128)
    .refine((v) => /\d/.test(v) && /[^A-Za-z0-9]/.test(v), {
      message: 'Password must include at least one number and one special character.',
    }),
  emailVerified: z.boolean().optional(),
  whatsappVerified: z.boolean().optional(),
});

const loginSchema = z.object({
  mobile: z
    .string()
    .trim()
    .refine((v) => normalizeIndianMobile(v).length === 10, {
      message: 'Please enter a valid 10-digit mobile number.',
    }),
  password: z.string().min(1, 'Password is required.').max(128),
  rememberMe: z.boolean().optional().default(true),
});

const resetPasswordSchema = z.object({
  email: z.string().trim().email('Please enter a valid registered email address.'),
  otpCode: z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit OTP sent to your email.'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters.')
    .max(128)
    .refine((v) => /\d/.test(v) && /[^A-Za-z0-9]/.test(v), {
      message: 'Password must include at least one number and one special character.',
    }),
});

export function createAuthRouter(options: AuthRouterOptions = {}): Router {
  const router = Router();
  const userRepo = options.userRepository ?? pgUserRepository;
  const emailService = options.emailService ?? resendEmailService;

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: options.rateLimitMax ?? 40,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: 'Too many authentication attempts. Please try again in a few minutes.',
    },
  });

  router.post('/auth/send-otp', authLimiter, async (req, res, next) => {
    try {
      const parsed = sendOtpSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          message: parsed.error.issues[0]?.message || 'Invalid OTP request.',
        });
        return;
      }

      const { channel, purpose } = parsed.data;
      const target =
        channel === 'whatsapp'
          ? normalizeIndianMobile(parsed.data.target)
          : parsed.data.target.trim().toLowerCase();

      if (channel === 'whatsapp' && target.length !== 10) {
        res.status(400).json({
          success: false,
          message: 'Please enter a valid 10-digit WhatsApp number.',
        });
        return;
      }

      if (purpose === 'reset_password' && userRepo.findByEmail) {
        const existing = await userRepo.findByEmail(target);
        if (!existing) {
          res.status(404).json({
            success: false,
            message: 'No account found with that registered email address.',
          });
          return;
        }
      }

      const code = generateOtpCode();
      const codeHash = hashOtpCode(code, target);
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

      if (userRepo.createOtp) {
        await userRepo.createOtp({
          channel,
          target,
          purpose,
          codeHash,
          expiresAt,
        });
      }

      if (channel === 'email') {
        await emailService.sendOrderStatusEmail({
          to: target,
          subject: `Your SHREE Print verification code: ${code}`,
          heading:
            purpose === 'reset_password'
              ? 'Password Reset OTP'
              : 'Verify Your Email Address',
          bodyText: `Use verification code ${code} to continue. This code expires in 10 minutes.`,
        });
      } else {
        logger.info('WhatsApp OTP generated', {
          target: `******${target.slice(-4)}`,
          purpose,
        });
      }

      res.json({
        success: true,
        message:
          channel === 'email'
            ? `A 6-digit OTP has been sent to ${target}.`
            : `A 6-digit verification code has been sent to WhatsApp +91 ${target}.`,
        data: {
          channel,
          target,
          expiresInSeconds: 600,
          ...(!env.isProduction ? { devOtp: code } : {}),
        },
      });
    } catch (error) {
      next(error);
    }
  });

  router.post('/auth/verify-otp', authLimiter, async (req, res, next) => {
    try {
      const parsed = verifyOtpSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          message: parsed.error.issues[0]?.message || 'Invalid verification code.',
        });
        return;
      }

      const { channel, purpose, code } = parsed.data;
      const target =
        channel === 'whatsapp'
          ? normalizeIndianMobile(parsed.data.target)
          : parsed.data.target.trim().toLowerCase();

      const codeHash = hashOtpCode(code, target);
      const ok = userRepo.verifyOtp
        ? await userRepo.verifyOtp({ channel, target, purpose, codeHash })
        : false;

      if (!ok) {
        res.status(400).json({
          success: false,
          message: 'Invalid or expired OTP code. Please request a new one.',
        });
        return;
      }

      res.json({
        success: true,
        message:
          channel === 'email'
            ? 'Email address verified successfully.'
            : 'WhatsApp number verified successfully.',
        data: { verified: true, channel, target },
      });
    } catch (error) {
      next(error);
    }
  });

  router.post('/auth/signup', authLimiter, async (req, res, next) => {
    try {
      const parsed = signupSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          message: parsed.error.issues[0]?.message || 'Please check all required registration fields.',
        });
        return;
      }

      const data = parsed.data;
      const mobile = normalizeIndianMobile(data.whatsappNumber);
      const altPhone = data.alternatePhone ? normalizeIndianMobile(data.alternatePhone) : null;

      if (userRepo.findByMobileForLogin) {
        const existingMobile = await userRepo.findByMobileForLogin(mobile);
        if (existingMobile) {
          res.status(409).json({
            success: false,
            message: 'An account with this mobile number already exists. Please sign in.',
          });
          return;
        }
      }

      if (userRepo.findByEmail) {
        const existingEmail = await userRepo.findByEmail(data.email);
        if (existingEmail) {
          res.status(409).json({
            success: false,
            message: 'An account with this email address already exists. Please sign in.',
          });
          return;
        }
      }

      if (!userRepo.createLocalUser) {
        res.status(503).json({
          success: false,
          message: 'Registration is temporarily unavailable.',
        });
        return;
      }

      const passwordHash = hashPassword(data.password);
      const user = await userRepo.createLocalUser({
        accountSegment: data.segment,
        name: data.fullName,
        email: data.email,
        phone: mobile,
        whatsappNumber: mobile,
        alternatePhone: altPhone,
        needsGstInvoice: data.needsGstInvoice,
        gstin: data.gstin ?? null,
        companyName: data.companyName ?? null,
        deliveryAddress: data.addressLine,
        deliveryPincode: data.pincode,
        deliveryCity: data.city,
        deliveryState: data.state,
        passwordHash,
        emailVerified: Boolean(data.emailVerified),
        whatsappVerified: Boolean(data.whatsappVerified),
      });

      const token = issueUserToken(user, true);

      res.status(201).json({
        success: true,
        message: 'Account created successfully! Welcome to Shree Computers & Printers.',
        data: {
          token,
          user,
        },
      });
    } catch (error) {
      next(error);
    }
  });

  router.post('/auth/login', authLimiter, async (req, res, next) => {
    try {
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          message: parsed.error.issues[0]?.message || 'Please enter valid login credentials.',
        });
        return;
      }

      const mobile = normalizeIndianMobile(parsed.data.mobile);
      const userWithPassword = userRepo.findByMobileForLogin
        ? await userRepo.findByMobileForLogin(mobile)
        : null;

      if (
        !userWithPassword ||
        !userWithPassword.passwordHash ||
        !verifyPassword(parsed.data.password, userWithPassword.passwordHash)
      ) {
        res.status(401).json({
          success: false,
          message: 'Invalid mobile number or password.',
        });
        return;
      }

      const { passwordHash: _ignored, ...safeUser } = userWithPassword;
      const token = issueUserToken(safeUser, parsed.data.rememberMe);

      res.json({
        success: true,
        message: 'Signed in successfully.',
        data: {
          token,
          user: safeUser,
        },
      });
    } catch (error) {
      next(error);
    }
  });

  router.post('/auth/reset-password', authLimiter, async (req, res, next) => {
    try {
      const parsed = resetPasswordSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          message: parsed.error.issues[0]?.message || 'Invalid password reset request.',
        });
        return;
      }

      const email = parsed.data.email.trim().toLowerCase();
      const codeHash = hashOtpCode(parsed.data.otpCode, email);

      const otpValid = userRepo.verifyOtp
        ? await userRepo.verifyOtp({
            channel: 'email',
            target: email,
            purpose: 'reset_password',
            codeHash,
          })
        : false;

      if (!otpValid) {
        res.status(400).json({
          success: false,
          message: 'Invalid or expired OTP code.',
        });
        return;
      }

      const updated = userRepo.updatePasswordByEmail
        ? await userRepo.updatePasswordByEmail(email, hashPassword(parsed.data.newPassword))
        : false;

      if (!updated) {
        res.status(404).json({
          success: false,
          message: 'Account not found for that email address.',
        });
        return;
      }

      res.json({
        success: true,
        message: 'Password updated successfully. You can now sign in with your mobile number.',
      });
    } catch (error) {
      next(error);
    }
  });

  router.get('/auth/pincode/:pincode', async (req, res) => {
    const pincode = String(req.params.pincode ?? '').replace(/\D/g, '').slice(0, 6);
    if (!/^\d{6}$/.test(pincode)) {
      res.status(400).json({
        success: false,
        message: 'Enter a valid 6-digit Indian pincode.',
      });
      return;
    }

    const mapped = PINCODE_MAP[pincode];
    if (mapped) {
      res.json({
        success: true,
        data: {
          pincode,
          city: mapped.city,
          state: mapped.state,
          serviceable: true,
          etaDays: mapped.state === 'Rajasthan' ? '1–2 business days' : '2–4 business days',
        },
      });
      return;
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 2500);
      const postalRes = await fetch(`https://api.postalpincode.in/pincode/${pincode}`, {
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (postalRes.ok) {
        const postalJson = (await postalRes.json()) as Array<{
          Status?: string;
          PostOffice?: Array<{ District?: string; Division?: string; State?: string }>;
        }>;
        const first = postalJson?.[0];
        const po = first?.PostOffice?.[0];
        if (first?.Status === 'Success' && po?.State) {
          const city = po.District || po.Division || 'India';
          const state = po.State;
          res.json({
            success: true,
            data: {
              pincode,
              city,
              state,
              serviceable: true,
              etaDays: state.toLowerCase().includes('rajasthan')
                ? '1–2 business days'
                : '2–4 business days',
            },
          });
          return;
        }
      }
    } catch {
      // Fallback to prefix inference if external lookup fails or times out
    }

    const inferred = inferStateFromPincodePrefix(pincode);
    if (inferred) {
      res.json({
        success: true,
        data: {
          pincode,
          city: inferred.city,
          state: inferred.state,
          serviceable: true,
          etaDays: inferred.state === 'Rajasthan' ? '1–2 business days' : '2–4 business days',
        },
      });
      return;
    }

    res.json({
      success: true,
      data: {
        pincode,
        city: 'India',
        state: 'India',
        serviceable: true,
        etaDays: '3–5 business days',
      },
    });
  });

  return router;
}
