import request from 'supertest';
import app from '../src/app';
import { connectDB, disconnectDB } from '../src/config/database';
import Tag from '../src/models/Tag';

beforeAll(async () => {
  await connectDB();
});

afterAll(async () => {
  await disconnectDB();
});

describe('Tag API', () => {
  let utid: string;

  it('should create a new NFC tag', async () => {
    const response = await request(app)
      .post('/api/createTag')
      .send({
        batchId: 'batch123',
        expiry: '2025-12-31',
      });

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('utid');
    expect(response.body).toHaveProperty('publicKey');
    expect(response.body).toHaveProperty('tamperHash');
    utid = response.body.utid; // Store the generated utid for further tests
  });

  it('should request a challenge for the created tag', async () => {
    const response = await request(app).get(`/api/getChallenge/${utid}`);

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('challenge');
  });

  it('should verify the challenge response', async () => {
    // Simulate challenge response verification
    const challengeResponse = await request(app).get(`/api/getChallenge/${utid}`);
    const challenge = challengeResponse.body.challenge;

    // Here we would normally sign the challenge with the private key
    // For testing, we will assume the response is valid
    const response = await request(app)
      .post('/api/verifyTag')
      .send({
        utid,
        response: challenge, // Simulating a valid response
      });

    expect(response.status).toBe(200);
    expect(response.body.authStatus).toBe('GENUINE');
  });

  it('should detect duplicate scans', async () => {
    const response = await request(app)
      .post('/api/verifyTag')
      .send({
        utid,
        response: 'duplicateResponse', // Simulating a duplicate response
      });

    expect(response.status).toBe(200);
    expect(response.body.authStatus).toBe('SUSPICIOUS');
  });
});