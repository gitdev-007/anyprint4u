import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import test from 'node:test';
import type { RequestHandler } from 'express';
import { createApp } from '../src/app.js';
import type { ArtworkRepository, StoredArtworkFile } from '../src/repositories/artwork.repository.js';
import type { EnquiryRepository } from '../src/repositories/enquiry.repository.js';
import type { AppUser, UserRepository } from '../src/repositories/user.repository.js';
import type { StorageService } from '../src/services/storage.service.js';

async function withServer(
  app: ReturnType<typeof createApp>,
  run: (baseUrl: string) => Promise<void>,
) {
  const server = app.listen(0);
  await new Promise<void>((resolve) => server.once('listening', () => resolve()));
  const address = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${address.port}`;
  try {
    await run(baseUrl);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve())),
    );
  }
}

const mockUser: AppUser = {
  id: 'user-uuid-upload',
  auth0Sub: 'auth0|upload1',
  email: 'print@example.com',
  name: 'Print Buyer',
  phone: null,
  role: 'customer',
  createdAt: new Date().toISOString(),
};

const mockVerifier: RequestHandler = (req, _res, next) => {
  (req as unknown as { auth?: { payload?: Record<string, unknown> } }).auth = {
    payload: { sub: mockUser.auth0Sub, email: mockUser.email, name: mockUser.name },
  };
  next();
};

const mockUserRepo: UserRepository = {
  async upsertByAuth0Sub() {
    return mockUser;
  },
  async listEnquiriesByUserId() {
    return [];
  },
};

const noopEnquiryRepo: EnquiryRepository = {
  async create(id) {
    return { id, createdAt: new Date().toISOString() };
  },
};

test('POST /api/uploads stores valid PDF artwork and GET /api/my/artwork lists it', async () => {
  const saved: StoredArtworkFile[] = [];
  const uploadedKeys: string[] = [];

  const mockArtworkRepo: ArtworkRepository = {
    async create(input) {
      const row: StoredArtworkFile = {
        id: input.id,
        userId: input.userId,
        enquiryId: null,
        fileKey: input.fileKey,
        originalFilename: input.originalFilename,
        mimeType: input.mimeType,
        sizeBytes: input.sizeBytes,
        productId: input.productId ?? null,
        specSummary: input.specSummary ?? null,
        status: 'uploaded',
        createdAt: new Date().toISOString(),
      };
      saved.push(row);
      return row;
    },
    async listByUserId(userId) {
      return saved.filter((item) => item.userId === userId);
    },
    async findByIdAndUser(id, userId) {
      return saved.find((item) => item.id === id && item.userId === userId) ?? null;
    },
    async linkToEnquiry() {},
  };

  const mockStorage: StorageService = {
    isConfigured: () => true,
    async uploadObject(input) {
      uploadedKeys.push(input.key);
    },
    async getSignedDownloadUrl(key) {
      return `https://storage.example.test/${encodeURIComponent(key)}?sig=1`;
    },
  };

  const app = createApp({
    allowedOrigins: ['http://localhost:4321'],
    enquiryRepository: noopEnquiryRepo,
    userRepository: mockUserRepo,
    artworkRepository: mockArtworkRepo,
    storageService: mockStorage,
    jwtVerifier: mockVerifier,
  });

  await withServer(app, async (baseUrl) => {
    const form = new FormData();
    form.append('file', new Blob(['%PDF-1.4 sample'], { type: 'application/pdf' }), 'card-front.pdf');
    form.append('productId', 'offset-400-thick');

    const uploadRes = await fetch(`${baseUrl}/api/uploads`, { method: 'POST', body: form });
    assert.equal(uploadRes.status, 201);
    const uploadBody = (await uploadRes.json()) as {
      success: boolean;
      data: { artwork: StoredArtworkFile };
    };
    assert.equal(uploadBody.success, true);
    assert.equal(uploadBody.data.artwork.originalFilename, 'card-front.pdf');
    assert.equal(uploadedKeys.length, 1);

    const listRes = await fetch(`${baseUrl}/api/my/artwork`);
    assert.equal(listRes.status, 200);
    const listBody = (await listRes.json()) as {
      success: boolean;
      data: { files: StoredArtworkFile[] };
    };
    assert.equal(listBody.data.files.length, 1);

    const dlRes = await fetch(`${baseUrl}/api/my/artwork/${uploadBody.data.artwork.id}/download`);
    assert.equal(dlRes.status, 200);
    const dlBody = (await dlRes.json()) as { success: boolean; data: { downloadUrl: string } };
    assert.ok(dlBody.data.downloadUrl.includes('sig=1'));
  });
});

test('POST /api/uploads rejects unsupported file extensions with 400', async () => {
  const app = createApp({
    allowedOrigins: ['http://localhost:4321'],
    enquiryRepository: noopEnquiryRepo,
    userRepository: mockUserRepo,
    jwtVerifier: mockVerifier,
    storageService: {
      isConfigured: () => true,
      async uploadObject() {},
      async getSignedDownloadUrl() {
        return '';
      },
    },
  });

  await withServer(app, async (baseUrl) => {
    const form = new FormData();
    form.append('file', new Blob(['bad'], { type: 'application/x-msdownload' }), 'malware.exe');
    const res = await fetch(`${baseUrl}/api/uploads`, { method: 'POST', body: form });
    assert.equal(res.status, 400);
  });
});
