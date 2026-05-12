import request from 'supertest';
import app from '../../server.js';
import { getAdminToken, getStudentToken } from '../helpers/auth.helper.js';

describe('GET /api/notices', () => {

  test('TC-NOTICE-01: Returns empty array when no notices', async () => {
    const res = await request(app).get('/api/notices');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBe(0);
  });

  test('TC-NOTICE-02: Returns notices sorted newest first', async () => {
    const token = await getAdminToken();
    await request(app).post('/api/notices')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'First Notice', body: 'Old notice body' });
    await new Promise(r => setTimeout(r, 50));
    await request(app).post('/api/notices')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Second Notice', body: 'New notice body' });

    const res = await request(app).get('/api/notices');
    expect(res.body.data[0].title).toBe('Second Notice');
    expect(res.body.data[1].title).toBe('First Notice');
  });

  test('TC-NOTICE-03: Each notice has _id, title, body, createdAt fields', async () => {
    const token = await getAdminToken();
    await request(app).post('/api/notices')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Test Notice', body: 'Test Body' });

    const res = await request(app).get('/api/notices');
    const n = res.body.data[0];
    expect(n._id).toBeDefined();
    expect(n.title).toBe('Test Notice');
    expect(n.body).toBe('Test Body');
    expect(n.createdAt).toBeDefined();
  });
});

describe('POST /api/notices', () => {

  test('TC-NOTICE-04: Admin can create a notice', async () => {
    const token = await getAdminToken();
    const res = await request(app)
      .post('/api/notices')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Exam Schedule', body: 'Exams start April 15th.' });

    expect(res.status).toBe(201);
    expect(res.body.data.title).toBe('Exam Schedule');
    expect(res.body.data._id).toBeDefined();
    expect(res.body.data.createdAt).toBeDefined();
  });

  test('TC-NOTICE-05: Student cannot create a notice — 403', async () => {
    const token = await getStudentToken();
    const res = await request(app)
      .post('/api/notices')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Test', body: 'Body' });

    expect(res.status).toBe(403);
  });

  test('TC-NOTICE-06: Missing title returns 400', async () => {
    const token = await getAdminToken();
    const res = await request(app)
      .post('/api/notices')
      .set('Authorization', `Bearer ${token}`)
      .send({ body: 'Only body, no title' });

    expect(res.status).toBe(400);
  });

  test('TC-NOTICE-07: Missing body returns 400', async () => {
    const token = await getAdminToken();
    const res = await request(app)
      .post('/api/notices')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Only title, no body' });

    expect(res.status).toBe(400);
  });
});

describe('PUT /api/notices/:id', () => {

  test('TC-NOTICE-08: Admin can update a notice', async () => {
    const token = await getAdminToken();
    const create = await request(app)
      .post('/api/notices')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Old Title', body: 'Old Body' });
    const id = create.body.data._id;

    const update = await request(app)
      .put(`/api/notices/${id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Updated Title', body: 'Updated Body' });

    expect(update.status).toBe(200);
    expect(update.body.data.title).toBe('Updated Title');
    expect(update.body.data.body).toBe('Updated Body');
  });
});

describe('DELETE /api/notices/:id', () => {

  test('TC-NOTICE-09: Admin can delete a notice', async () => {
    const token = await getAdminToken();
    const create = await request(app)
      .post('/api/notices')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Delete Me', body: 'Body text' });
    const id = create.body.data._id;

    const del = await request(app)
      .delete(`/api/notices/${id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(del.status).toBe(200);

    // Verify gone
    const list = await request(app).get('/api/notices');
    expect(list.body.data.find(n => n._id === id)).toBeUndefined();
  });

  test('TC-NOTICE-10: Student cannot delete — 403', async () => {
    const adminToken   = await getAdminToken();
    const studentToken = await getStudentToken();
    const create = await request(app)
      .post('/api/notices')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'Protected', body: 'Body' });
    const id = create.body.data._id;

    const del = await request(app)
      .delete(`/api/notices/${id}`)
      .set('Authorization', `Bearer ${studentToken}`);

    expect(del.status).toBe(403);
  });
});
