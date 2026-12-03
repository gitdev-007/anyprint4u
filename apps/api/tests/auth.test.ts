import assert from 'node:assert/strict';
import test from 'node:test';
import { createApp } from '../src/app.js';
import type { AppUser, CreateLocalUserInput, UserRepository, UserWithPassword } from '../src/repositories/user.repository.js';

function createInMemoryAuthUserRepo(): UserRepository {
  const usersById = new Map<string, UserWithPassword>();
  const otps: Array<{
    channel: 'email' | 'whatsapp';
    target: string;
    purpose: 'verify_email' | 'verify_whatsapp' | 'reset_password';
    codeHash: string;
    verified: boolean;
  }> = [];

  return {
    async upsertByAuth0Sub(input) {
      return {
        id: 'auth0-user-1',
        auth0Sub: input.auth0Sub,
        email: input.email ?? '',
        name: input.name ?? null,
        phone: null,
        role: 'customer',
        accountSegment: 'CUSTOMER',
        whatsappNumber: null,
        alternatePhone: null,
        needsGstInvoice: false,
        gstin: null,
        companyName: null,
        deliveryAddress: null,
        deliveryPincode: null,
        deliveryCity: null,
        deliveryState: null,
        emailVerified: true,
        whatsappVerified: false,
        superCoins: 0,
        createdAt: new Date().toISOString(),
      };
    },
    async findById(id: string): Promise<AppUser | null> {
      const found = usersById.get(id);
      if (!found) return null;
      const { passwordHash: _ignored, ...safe } = found;
      return safe;
    },
    async findByMobileForLogin(mobile: string): Promise<UserWithPassword | null> {
      for (const user of usersById.values()) {
        if (user.phone === mobile || user.whatsappNumber === mobile) {
          return user;
        }
      }
      return null;
    },
    async findByEmail(email: string): Promise<AppUser | null> {
      for (const user of usersById.values()) {
        if (user.email.toLowerCase() === email.toLowerCase()) {
          const { passwordHash: _ignored, ...safe } = user;
          return safe;
        }
      }
      return null;
    },
    async createLocalUser(input: CreateLocalUserInput): Promise<AppUser> {
      const id = `user-${usersById.size + 1}`;
      const record: UserWithPassword = {
        id,
        auth0Sub: null,
        email: input.email.toLowerCase(),
        name: input.name,
        phone: input.phone,
        role: 'customer',
        accountSegment: input.accountSegment,
        whatsappNumber: input.whatsappNumber,
        alternatePhone: input.alternatePhone ?? null,
        needsGstInvoice: input.needsGstInvoice,
        gstin: input.gstin ?? null,
        companyName: input.companyName ?? null,
        deliveryAddress: input.deliveryAddress,
        deliveryPincode: input.deliveryPincode,
        deliveryCity: input.deliveryCity,
        deliveryState: input.deliveryState,
        emailVerified: Boolean(input.emailVerified),
        whatsappVerified: Boolean(input.whatsappVerified),
        superCoins: 50,
        passwordHash: input.passwordHash,
        createdAt: new Date().toISOString(),
      };
      usersById.set(id, record);
      const { passwordHash: _ignored, ...safe } = record;
      return safe;
    },
    async updatePasswordByEmail(email: string, passwordHash: string): Promise<boolean> {
      for (const user of usersById.values()) {
        if (user.email.toLowerCase() === email.toLowerCase()) {
          user.passwordHash = passwordHash;
          return true;
        }
      }
      return false;
    },
    async createOtp(input) {
      otps.push({
        channel: input.channel,
        target: input.target.toLowerCase(),
        purpose: input.purpose,
        codeHash: input.codeHash,
        verified: false,
      });
    },
    async verifyOtp(input) {
      const match = [...otps]
        .reverse()
        .find(
          (o) =>
            o.channel === input.channel &&
            o.target === input.target.toLowerCase() &&
            o.purpose === input.purpose &&
            o.codeHash === input.codeHash &&
            !o.verified,
        );
      if (!match) return false;
      match.verified = true;
      return true;
    },
    async listEnquiriesByUserId() {
      return [];
    },
  };
}

test('Super91-style signup, OTP verification, mobile login, /api/me, and password reset work end-to-end', async () => {
  const userRepo = createInMemoryAuthUserRepo();
  const app = createApp({
    userRepository: userRepo,
    checkDb: async () => true,
  });

  const server = app.listen(0);
  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : 0;
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // 1. Send & verify email OTP
    const sendEmailOtp = await fetch(`${baseUrl}/api/auth/send-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        channel: 'email',
        target: 'rahul@example.com',
        purpose: 'verify_email',
      }),
    });
    assert.equal(sendEmailOtp.status, 200);
    const emailOtpJson = (await sendEmailOtp.json()) as { data: { devOtp: string } };
    assert.match(emailOtpJson.data.devOtp, /^\d{6}$/);

    const verifyEmailOtp = await fetch(`${baseUrl}/api/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        channel: 'email',
        target: 'rahul@example.com',
        purpose: 'verify_email',
        code: emailOtpJson.data.devOtp,
      }),
    });
    assert.equal(verifyEmailOtp.status, 200);

    // 2. Signup as CORPORATE_USER
    const signupRes = await fetch(`${baseUrl}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        segment: 'CORPORATE_USER',
        fullName: 'Rahul Sharma',
        email: 'rahul@example.com',
        whatsappNumber: '9829012345',
        needsGstInvoice: true,
        gstin: '08AAAAA0000A1Z5',
        companyName: 'Jaipur Craft Co',
        addressLine: '42 MI Road',
        pincode: '302001',
        state: 'Rajasthan',
        city: 'Jaipur',
        password: 'Print@2026',
        emailVerified: true,
        whatsappVerified: true,
      }),
    });
    assert.equal(signupRes.status, 201);
    const signupJson = (await signupRes.json()) as {
      data: { token: string; user: AppUser };
    };
    assert.equal(signupJson.data.user.accountSegment, 'CORPORATE_USER');
    assert.equal(signupJson.data.user.superCoins, 50);

    // 3. Call /api/me with issued token
    const meRes = await fetch(`${baseUrl}/api/me`, {
      headers: { Authorization: `Bearer ${signupJson.data.token}` },
    });
    assert.equal(meRes.status, 200);
    const meJson = (await meRes.json()) as { data: { user: AppUser } };
    assert.equal(meJson.data.user.email, 'rahul@example.com');

    // 4. Login with 10-digit mobile + password
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mobile: '9829012345',
        password: 'Print@2026',
        rememberMe: true,
      }),
    });
    assert.equal(loginRes.status, 200);

    // 5. Forgot password OTP + Reset password
    const resetOtpRes = await fetch(`${baseUrl}/api/auth/send-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        channel: 'email',
        target: 'rahul@example.com',
        purpose: 'reset_password',
      }),
    });
    assert.equal(resetOtpRes.status, 200);
    const resetOtpJson = (await resetOtpRes.json()) as { data: { devOtp: string } };

    const resetRes = await fetch(`${baseUrl}/api/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'rahul@example.com',
        otpCode: resetOtpJson.data.devOtp,
        newPassword: 'NewPrint@2026',
      }),
    });
    assert.equal(resetRes.status, 200);

    // 6. Login with new password
    const loginNewRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mobile: '9829012345',
        password: 'NewPrint@2026',
      }),
    });
    assert.equal(loginNewRes.status, 200);
  } finally {
    server.close();
  }
});
