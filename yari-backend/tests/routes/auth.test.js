import request from 'supertest';
import app from '../../server.js';
import User from '../../models/User.js';
import { getAdminToken, getStudentToken } from '../helpers/auth.helper.js';

describe('POST /api/auth/login', () => {

  // ── ADMIN LOGIN ────────────────────────────────────────────────

  test('TC-AUTH-01: Admin login with correct credentials returns token and user', async () => {
    await User.create({ studentId:'admin', password:'admin123', name:'Admin', role:'admin' });
    const res = await request(app)
      .post('/api/auth/login')
      .send({ id: 'admin', password: 'admin123', role: 'admin' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.role).toBe('admin');
    expect(res.body.data.user.name).toBe('Admin');
    // Must NOT expose password in response
    expect(res.body.data.user.password).toBeUndefined();
  });

  test('TC-AUTH-02: Admin login with wrong password returns 401', async () => {
    await User.create({ studentId:'admin', password:'admin123', name:'Admin', role:'admin' });
    const res = await request(app)
      .post('/api/auth/login')
      .send({ id: 'admin', password: 'wrongpass', role: 'admin' });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.data).toBeUndefined();
  });

  test('TC-AUTH-03: Admin login with wrong ID returns 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ id: 'notadmin', password: 'admin123', role: 'admin' });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  // ── STUDENT LOGIN ──────────────────────────────────────────────

  test('TC-AUTH-04: Student login with correct credentials returns token and user', async () => {
    await User.create({ studentId:'250807165', password:'Aditya@1', name:'Aditya', role:'student' });
    const res = await request(app)
      .post('/api/auth/login')
      .send({ id: '250807165', password: 'Aditya@1', role: 'student' });

    expect(res.status).toBe(200);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.role).toBe('student');
    expect(res.body.data.user.studentId).toBe('250807165');
  });

  test('TC-AUTH-05: Student login with wrong password returns 401', async () => {
    await User.create({ studentId:'250807165', password:'Aditya@1', name:'Aditya', role:'student' });
    const res = await request(app)
      .post('/api/auth/login')
      .send({ id: '250807165', password: 'wrongpass', role: 'student' });

    expect(res.status).toBe(401);
  });

  test('TC-AUTH-06: Student cannot login with admin role flag', async () => {
    await User.create({ studentId:'250807165', password:'Aditya@1', name:'Aditya', role:'student' });
    const res = await request(app)
      .post('/api/auth/login')
      .send({ id: '250807165', password: 'Aditya@1', role: 'admin' });

    // Student account with admin role flag must be rejected
    expect(res.status).toBe(401);
  });

  test('TC-AUTH-07: Missing fields returns 400 or 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({});

    expect([400, 401]).toContain(res.status);
  });
});

describe('GET /api/auth/profile', () => {

  test('TC-AUTH-08: Get profile with valid token returns user object', async () => {
    const token = await getAdminToken();
    const res = await request(app)
      .get('/api/auth/profile')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.role).toBe('admin');
    expect(res.body.data.password).toBeUndefined();
  });

  test('TC-AUTH-09: Get profile without token returns 401', async () => {
    const res = await request(app).get('/api/auth/profile');
    expect(res.status).toBe(401);
  });

  test('TC-AUTH-10: Get profile with invalid token returns 401', async () => {
    const res = await request(app)
      .get('/api/auth/profile')
      .set('Authorization', 'Bearer faketoken.invalid.here');
    expect(res.status).toBe(401);
  });
});

describe('POST /api/auth/logout', () => {

  test('TC-AUTH-11: Logout with valid token returns 200', async () => {
    const token = await getAdminToken();
    const res = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});
