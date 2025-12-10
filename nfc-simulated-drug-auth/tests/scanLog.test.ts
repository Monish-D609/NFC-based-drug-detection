import request from 'supertest';
import app from '../src/app'; // Adjust the path as necessary
import { connectDB, disconnectDB } from '../src/config/database';
import ScanLog from '../src/models/ScanLog';

describe('ScanLog API', () => {
  beforeAll(async () => {
    await connectDB();
  });

  afterAll(async () => {
    await disconnectDB();
  });

  beforeEach(async () => {
    await ScanLog.deleteMany({});
  });

  it('should log a scan and return the log entry', async () => {
    const scanData = {
      utid: 'test-uuid-1234',
      scanTime: new Date(),
      ip: '192.168.1.1',
      location: 'Test Location',
      result: 'GENUINE',
    };

    const response = await request(app)
      .post('/api/logScan')
      .send(scanData)
      .expect(201);

    expect(response.body).toHaveProperty('utid', scanData.utid);
    expect(response.body).toHaveProperty('result', scanData.result);
  });

  it('should return all scan logs', async () => {
    const scanData1 = {
      utid: 'test-uuid-1234',
      scanTime: new Date(),
      ip: '192.168.1.1',
      location: 'Test Location',
      result: 'GENUINE',
    };

    const scanData2 = {
      utid: 'test-uuid-5678',
      scanTime: new Date(),
      ip: '192.168.1.2',
      location: 'Another Location',
      result: 'FAKE',
    };

    await request(app).post('/api/logScan').send(scanData1);
    await request(app).post('/api/logScan').send(scanData2);

    const response = await request(app).get('/api/getScanLogs').expect(200);

    expect(response.body.length).toBe(2);
    expect(response.body[0]).toHaveProperty('utid', scanData1.utid);
    expect(response.body[1]).toHaveProperty('utid', scanData2.utid);
  });

  it('should return a specific scan log by utid', async () => {
    const scanData = {
      utid: 'test-uuid-1234',
      scanTime: new Date(),
      ip: '192.168.1.1',
      location: 'Test Location',
      result: 'GENUINE',
    };

    await request(app).post('/api/logScan').send(scanData);

    const response = await request(app)
      .get(`/api/getScanLog/${scanData.utid}`)
      .expect(200);

    expect(response.body).toHaveProperty('utid', scanData.utid);
  });
});