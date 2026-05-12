import request from 'supertest';
import app from '../../server.js';
import { getAdminToken, getStudentToken } from '../helpers/auth.helper.js';
import { getDummyPDFBuffer, DUMMY_PDF_NAME } from '../helpers/file.helper.js';

describe('Public can see admin uploads', () => {
  test('TC-PUBLIC-01: File uploaded by admin appears in public file list', async () => {
    const adminToken = await getAdminToken();
    await request(app).post('/api/files/upload')
      .set('Authorization', `Bearer ${adminToken}`)
      .field('section', 'answer-scripts').field('subject', 'Operating Systems')
      .attach('file', getDummyPDFBuffer(), 'OS_Final_Exam.pdf');

    const publicRes = await request(app).get('/api/files?section=answer-scripts');
    expect(publicRes.status).toBe(200);
    expect(publicRes.body.data.length).toBe(1);
    expect(publicRes.body.data[0].name).toBe('OS_Final_Exam.pdf');
    expect(publicRes.body.data[0].subject).toBe('Operating Systems');
  });

  test('TC-PUBLIC-02: Student token also sees the same files as public', async () => {
    const adminToken = await getAdminToken();
    const studentToken = await getStudentToken();
    await request(app).post('/api/files/upload')
      .set('Authorization', `Bearer ${adminToken}`)
      .field('section', 'crt').field('subject', 'Reasoning').field('category', 'Reasoning')
      .attach('file', getDummyPDFBuffer(), 'Reasoning_Practice.pdf');

    const studentRes = await request(app).get('/api/files?section=crt')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(studentRes.status).toBe(200);
    expect(studentRes.body.data[0].name).toBe('Reasoning_Practice.pdf');
    expect(studentRes.body.data[0].category).toBe('Reasoning');
  });

  test('TC-PUBLIC-03: Notice posted by admin appears on public notice board', async () => {
    const adminToken = await getAdminToken();
    await request(app).post('/api/notices')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'Important: Mid-Semester Exam Dates', body: 'Exams will be held from April 15 to April 20.' });

    const publicRes = await request(app).get('/api/notices');
    expect(publicRes.status).toBe(200);
    expect(publicRes.body.data.length).toBe(1);
    expect(publicRes.body.data[0].title).toBe('Important: Mid-Semester Exam Dates');
  });

  test('TC-PUBLIC-04: Public cannot upload files — 401', async () => {
    const res = await request(app).post('/api/files/upload')
      .field('section', 'answer-scripts').field('subject', 'Math')
      .attach('file', getDummyPDFBuffer(), DUMMY_PDF_NAME);
    expect(res.status).toBe(401);
  });

  test('TC-PUBLIC-05: Public cannot post notices — 401', async () => {
    const res = await request(app).post('/api/notices')
      .send({ title: 'Fake Notice', body: 'Should not be allowed' });
    expect(res.status).toBe(401);
  });

  test('TC-PUBLIC-06: Public cannot edit timetable — 401', async () => {
    const res = await request(app).put('/api/timetable')
      .send({ data: [['Monday','X','X','X','X','X','X']] });
    expect(res.status).toBe(401);
  });

  test('TC-PUBLIC-07: Public CAN read timetable without token', async () => {
    const res = await request(app).get('/api/timetable');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });
});
