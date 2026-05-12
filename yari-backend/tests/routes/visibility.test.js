import request from 'supertest';
import app from '../../server.js';
import { getAdminToken, getStudentToken } from '../helpers/auth.helper.js';
import { getDummyPDFBuffer } from '../helpers/file.helper.js';

describe('Cross-Account Visibility Tests', () => {

  test('TC-VISIBILITY-01: Admin uploads a file and it is visible to both Admin and Student', async () => {
    const adminToken = await getAdminToken();
    const studentToken = await getStudentToken();

    // 1. Admin uploads
    const uploadRes = await request(app)
      .post('/api/files/upload')
      .set('Authorization', `Bearer ${adminToken}`)
      .field('section', 'answer-scripts')
      .field('subject', 'Visibility Test Subject')
      .attach('file', getDummyPDFBuffer(), 'visibility_test.pdf');

    expect(uploadRes.status).toBe(201);
    const fileId = uploadRes.body.data._id;

    // 2. Admin verifies visibility
    const adminListRes = await request(app)
      .get('/api/files?section=answer-scripts')
      .set('Authorization', `Bearer ${adminToken}`);
    
    expect(adminListRes.status).toBe(200);
    const adminFile = adminListRes.body.data.find(f => f._id === fileId);
    expect(adminFile).toBeDefined();
    expect(adminFile.subject).toBe('Visibility Test Subject');

    // 3. Student (Public) verifies visibility
    const studentListRes = await request(app)
      .get('/api/files?section=answer-scripts')
      .set('Authorization', `Bearer ${studentToken}`);
    
    expect(studentListRes.status).toBe(200);
    const studentFile = studentListRes.body.data.find(f => f._id === fileId);
    expect(studentFile).toBeDefined();
    expect(studentFile.subject).toBe('Visibility Test Subject');
  });

  test('TC-VISIBILITY-02: Admin creates a notice and it is visible to both Admin and Student', async () => {
    const adminToken = await getAdminToken();
    const studentToken = await getStudentToken();

    // 1. Admin creates notice
    const noticeRes = await request(app)
      .post('/api/notices')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'Visibility Notice', body: 'This is a test notice' });

    expect(noticeRes.status).toBe(201);
    const noticeId = noticeRes.body.data._id;

    // 2. Admin verifies
    const adminListRes = await request(app)
      .get('/api/notices')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminListRes.body.data.find(n => n._id === noticeId)).toBeDefined();

    // 3. Student verifies
    const studentListRes = await request(app)
      .get('/api/notices')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(studentListRes.body.data.find(n => n._id === noticeId)).toBeDefined();
  });

  test('TC-VISIBILITY-03: Admin updates timetable and it is visible to both Admin and Student', async () => {
    const adminToken = await getAdminToken();
    const studentToken = await getStudentToken();

    // 1. Admin updates timetable
    const newTimetable = [
      ['MON', 'Math', 'Physics', 'Chemistry', 'LUNCH', 'English', 'CS'],
      ['TUE', 'Math', 'Physics', 'Chemistry', 'LUNCH', 'English', 'CS'],
      ['WED', 'Math', 'Physics', 'Chemistry', 'LUNCH', 'English', 'CS'],
      ['THU', 'Math', 'Physics', 'Chemistry', 'LUNCH', 'English', 'CS'],
      ['FRI', 'Math', 'Physics', 'Chemistry', 'LUNCH', 'English', 'CS'],
      ['SAT', 'Math', 'Physics', 'Chemistry', 'LUNCH', 'English', 'CS']
    ];
    const updateRes = await request(app)
      .put('/api/timetable')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ data: newTimetable });

    expect(updateRes.status).toBe(200);

    // 2. Admin verifies
    const adminRes = await request(app)
      .get('/api/timetable')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminRes.body.data[0][1]).toBe('Math');

    // 3. Student verifies
    const studentRes = await request(app)
      .get('/api/timetable')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(studentRes.body.data[0][1]).toBe('Math');
  });
});
