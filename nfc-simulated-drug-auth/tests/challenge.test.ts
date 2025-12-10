import request from 'supertest';
import app from '../src/app';
import Challenge from '../src/models/Challenge';
import Tag from '../src/models/Tag';
import { sign } from 'crypto';
import connectDB from '../src/config/database';
import mongoose from 'mongoose';

describe('Challenge API', () => {
  let utid: string;
  let challenge: string;

  beforeAll(async () => {
    // Connect to database for tests
    await connectDB();

    // Create a tag to get a valid utid
    const tagResponse = await request(app)
      .post('/api/createTag')
      .send({ batchId: 'batch123', expiry: '2025-12-31' });
    utid = tagResponse.body.utid;
  });

  beforeEach(async () => {
    // Request a fresh challenge before each test
    const response = await request(app).get(`/api/getChallenge/${utid}`);
    challenge = response.body.challenge;
  });

  afterEach(async () => {
    // Clean up the Challenge collection after each test
    await Challenge.deleteMany({});
  });

  afterAll(async () => {
    // Disconnect mongoose
    await mongoose.disconnect();
  });

  test('should request a challenge', async () => {
    expect(challenge).toBeDefined();
  });

  test('should verify challenge response', async () => {
    // Fetch the tag's private key directly from DB (test-only)
    const tag = await Tag.findOne({ utid }).lean();
    expect(tag).toBeDefined();
    const signature = sign('sha256', Buffer.from(challenge), tag!.privateKey).toString('base64');

    const response = await request(app).post('/api/verifyTag').send({
      utid,
      response: signature,
    });

    expect(response.status).toBe(200);
    expect(response.body.authStatus).toBe('GENUINE');
  });

  test('should return SUSPICIOUS for duplicate scan', async () => {
    // First scan
    const tag = await Tag.findOne({ utid }).lean();
    const signature = sign('sha256', Buffer.from(challenge), tag!.privateKey).toString('base64');

    await request(app).post('/api/verifyTag').send({ utid, response: signature });

    // Request a new challenge for second scan
    const response2 = await request(app).get(`/api/getChallenge/${utid}`);
    const challenge2 = response2.body.challenge;
    const signature2 = sign('sha256', Buffer.from(challenge2), tag!.privateKey).toString('base64');

    // Second scan (duplicate - because we already have a scan log)
    const response = await request(app).post('/api/verifyTag').send({ utid, response: signature2 });

    expect(response.status).toBe(200);
    expect(response.body.authStatus).toBe('SUSPICIOUS');
  });
});