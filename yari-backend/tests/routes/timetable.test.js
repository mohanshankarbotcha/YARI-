import request from 'supertest';
import app from '../../server.js';
import { getAdminToken, getStudentToken } from '../helpers/auth.helper.js';

describe('GET /api/timetable', () => {
  test('TC-TT-01: Public can get timetable without auth', async () => {
    const res = await request(app).get('/api/timetable');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBe(6);
  });

  test('TC-TT-02: Each row has 7 columns', async () => {
    const res = await request(app).get('/api/timetable');
    res.body.data.forEach(row => {
      expect(Array.isArray(row)).toBe(true);
      expect(row.length).toBe(7);
    });
  });

  test('TC-TT-03: First column of each row is a day name', async () => {
    const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    const res = await request(app).get('/api/timetable');
    res.body.data.forEach((row, i) => { expect(row[0]).toBe(days[i]); });
  });
});

describe('PUT /api/timetable', () => {
  const validData = [
    ['Monday','Math','Physics','Break','Chemistry','English','Lab'],
    ['Tuesday','CS','Math','Break','English','Physics','PE'],
    ['Wednesday','Chem','CS','Break','Math','Lab','Sports'],
    ['Thursday','Eng','Hindi','Break','Physics','CS','Math'],
    ['Friday','Math','Chem','Break','CS','English','Lab'],
    ['Saturday','Hindi','Physics','Break','Math','Sports','Free'],
  ];

  test('TC-TT-04: Admin can save a timetable', async () => {
    const token = await getAdminToken();
    const res = await request(app).put('/api/timetable')
      .set('Authorization', `Bearer ${token}`).send({ data: validData });
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual(validData);
  });

  test('TC-TT-05: Saved timetable is returned on next GET', async () => {
    const token = await getAdminToken();
    await request(app).put('/api/timetable')
      .set('Authorization', `Bearer ${token}`).send({ data: validData });
    const res = await request(app).get('/api/timetable');
    expect(res.body.data[0][1]).toBe('Math');
    expect(res.body.data[2][1]).toBe('Chem');
  });

  test('TC-TT-06: Student cannot save timetable — 403', async () => {
    const token = await getStudentToken();
    const res = await request(app).put('/api/timetable')
      .set('Authorization', `Bearer ${token}`).send({ data: validData });
    expect(res.status).toBe(403);
  });

  test('TC-TT-07: Invalid data (less than 6 rows) returns 400', async () => {
    const token = await getAdminToken();
    const res = await request(app).put('/api/timetable')
      .set('Authorization', `Bearer ${token}`)
      .send({ data: [['Monday','Math','Physics']] });
    expect(res.status).toBe(400);
  });
});
