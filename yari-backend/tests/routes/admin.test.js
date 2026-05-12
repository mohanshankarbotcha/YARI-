import request from 'supertest';
import app from '../../server.js';
import { getAdminToken, getStudentToken } from '../helpers/auth.helper.js';
import { getDummyPDFBuffer, DUMMY_PDF_NAME } from '../helpers/file.helper.js';

describe('GET /api/admin/stats', () => {
  test('TC-ADMIN-01: Returns stats with all required fields', async () => {
    const token = await getAdminToken();
    const res = await request(app).get('/api/admin/stats')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.answerScriptsCount).toBeDefined();
    expect(res.body.data.crtCount).toBeDefined();
    expect(res.body.data.noticesCount).toBeDefined();
    expect(res.body.data.storageUsedMB).toBeDefined();
    expect(res.body.data.storageLimitMB).toBe(1024);
  });

  test('TC-ADMIN-02: Stats reflect uploaded files correctly', async () => {
    const token = await getAdminToken();
    for (let i = 0; i < 2; i++) {
      await request(app).post('/api/files/upload')
        .set('Authorization', `Bearer ${token}`)
        .field('section', 'answer-scripts').field('subject', `Subject ${i}`)
        .attach('file', getDummyPDFBuffer(), `file${i}.pdf`);
    }
    await request(app).post('/api/files/upload')
      .set('Authorization', `Bearer ${token}`)
      .field('section', 'crt').field('subject', 'Aptitude')
      .attach('file', getDummyPDFBuffer(), 'crt_file.pdf');
    await request(app).post('/api/notices')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Test', body: 'Body' });

    const stats = await request(app).get('/api/admin/stats')
      .set('Authorization', `Bearer ${token}`);
    expect(stats.body.data.answerScriptsCount).toBe(2);
    expect(stats.body.data.crtCount).toBe(1);
    expect(stats.body.data.noticesCount).toBe(1);
  });

  test('TC-ADMIN-03: Student cannot access stats — 403', async () => {
    const token = await getStudentToken();
    const res = await request(app).get('/api/admin/stats')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });

  test('TC-ADMIN-04: No token returns 401', async () => {
    const res = await request(app).get('/api/admin/stats');
    expect(res.status).toBe(401);
  });
});

describe('GET /api/admin/activity', () => {
  test('TC-ADMIN-05: Returns activity array of max 10 items', async () => {
    const token = await getAdminToken();
    const res = await request(app).get('/api/admin/activity')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeLessThanOrEqual(10);
  });

  test('TC-ADMIN-06: Upload creates an activity log entry', async () => {
    const token = await getAdminToken();
    await request(app).post('/api/files/upload')
      .set('Authorization', `Bearer ${token}`)
      .field('section', 'answer-scripts').field('subject', 'Math')
      .attach('file', getDummyPDFBuffer(), DUMMY_PDF_NAME);

    const res = await request(app).get('/api/admin/activity')
      .set('Authorization', `Bearer ${token}`);
    expect(res.body.data.length).toBeGreaterThan(0);
    expect(res.body.data[0].action).toContain('Uploaded');
    expect(res.body.data[0].icon).toBe('📄');
    expect(res.body.data[0].timestamp).toBeDefined();
  });
});

describe('GET /api/admin/storage', () => {
  test('TC-ADMIN-07: Returns storage breakdown with correct shape', async () => {
    const token = await getAdminToken();
    const res = await request(app).get('/api/admin/storage')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.totalUsedBytes).toBeDefined();
    expect(res.body.data.limitBytes).toBe(1073741824);
    expect(Array.isArray(res.body.data.breakdown)).toBe(true);
  });
});

describe('DELETE /api/admin/clear-all', () => {
  test('TC-ADMIN-08: Admin can clear all data', async () => {
    const token = await getAdminToken();
    await request(app).post('/api/files/upload')
      .set('Authorization', `Bearer ${token}`)
      .field('section','answer-scripts').field('subject','Math')
      .attach('file', getDummyPDFBuffer(), DUMMY_PDF_NAME);
    await request(app).post('/api/notices')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Test', body: 'Body' });

    const clearRes = await request(app).delete('/api/admin/clear-all')
      .set('Authorization', `Bearer ${token}`);
    expect(clearRes.status).toBe(200);

    const files = await request(app).get('/api/files?section=answer-scripts');
    const notices = await request(app).get('/api/notices');
    expect(files.body.data.length).toBe(0);
    expect(notices.body.data.length).toBe(0);
  });

  test('TC-ADMIN-09: Student cannot clear all data — 403', async () => {
    const token = await getStudentToken();
    const res = await request(app).delete('/api/admin/clear-all')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });
});
