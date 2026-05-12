import request from 'supertest';
import app from '../../server.js';
import User from '../../models/User.js';
import { getDummyPDFBuffer } from '../helpers/file.helper.js';

describe('FULL FLOW: Complete YARI Website Simulation', () => {
  test('Complete Integration Flow (Login -> Upload -> Public View -> Block Student -> Admin Cleanup)', async () => {
    let adminToken, studentToken;
    let uploadedFileId, uploadedNoticeId;

    // ── PHASE 1: Login ─────────────────────────────────────────────
    // FLOW-01: Admin can login
    await User.create({ studentId:'admin', password:'admin123', name:'Admin', role:'admin' });
    let res = await request(app).post('/api/auth/login')
      .send({ id:'admin', password:'admin123', role:'admin' });
    adminToken = res.body.data.token;
    expect(adminToken).toBeDefined();
    expect(res.body.data.user.role).toBe('admin');

    // FLOW-02: Student can login
    await User.create({ studentId:'250807165', password:'Aditya@1', name:'Aditya', role:'student' });
    res = await request(app).post('/api/auth/login')
      .send({ id:'250807165', password:'Aditya@1', role:'student' });
    studentToken = res.body.data.token;
    expect(studentToken).toBeDefined();
    expect(res.body.data.user.role).toBe('student');

    // ── PHASE 2: Admin uploads content ────────────────────────────
    // FLOW-03: Admin uploads an answer script file
    res = await request(app).post('/api/files/upload')
      .set('Authorization', `Bearer ${adminToken}`)
      .field('section', 'answer-scripts').field('subject', 'Computer Science')
      .attach('file', getDummyPDFBuffer(), 'CS_Final_2026.pdf');
    uploadedFileId = res.body.data._id;
    expect(res.status).toBe(201);
    expect(uploadedFileId).toBeDefined();

    // FLOW-04: Admin posts a notice
    res = await request(app).post('/api/notices')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'Final Exam Schedule 2026', body: 'Final exams will be held from May 10 to May 20.' });
    uploadedNoticeId = res.body.data._id;
    expect(res.status).toBe(201);
    expect(uploadedNoticeId).toBeDefined();

    // FLOW-05: Admin saves a timetable
    res = await request(app).put('/api/timetable')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ data: [
        ['Monday','CS','Math','Break','Physics','Chemistry','Lab'],
        ['Tuesday','Math','CS','Break','Chemistry','Physics','PE'],
        ['Wednesday','Physics','Chemistry','Break','CS','Math','Seminar'],
        ['Thursday','Chem','Physics','Break','Math','CS','Lab'],
        ['Friday','CS','Math','Break','Physics','Chemistry','Project'],
        ['Saturday','Tutorial','Tutorial','Break','Sports','-','-'],
      ]});
    expect(res.status).toBe(200);
    expect(res.body.data[0][1]).toBe('CS');

    // ── PHASE 3: Public/Student sees all admin content ─────────────
    // FLOW-06: Public can see the uploaded file (no token)
    res = await request(app).get('/api/files?section=answer-scripts');
    expect(res.status).toBe(200);
    let file = res.body.data.find(f => f._id === uploadedFileId);
    expect(file).toBeDefined();
    expect(file.name).toBe('CS_Final_2026.pdf');

    // FLOW-07: Student token can see the uploaded file
    res = await request(app).get('/api/files?section=answer-scripts')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(res.body.data.find(f => f._id === uploadedFileId)).toBeDefined();

    // FLOW-08: Public can see the posted notice
    res = await request(app).get('/api/notices');
    let notice = res.body.data.find(n => n._id === uploadedNoticeId);
    expect(notice).toBeDefined();
    expect(notice.title).toBe('Final Exam Schedule 2026');

    // FLOW-09: Public can read the timetable
    res = await request(app).get('/api/timetable');
    expect(res.status).toBe(200);
    expect(res.body.data[0][0]).toBe('Monday');
    expect(res.body.data[0][1]).toBe('CS');

    // FLOW-10: Public can download the file
    res = await request(app).get(`/api/files/${uploadedFileId}/download`);
    expect(res.status).toBe(200);

    // ── PHASE 4: Student is BLOCKED from admin actions ─────────────
    // FLOW-11: Student CANNOT upload files
    res = await request(app).post('/api/files/upload')
      .set('Authorization', `Bearer ${studentToken}`)
      .field('section','answer-scripts').field('subject','Math')
      .attach('file', getDummyPDFBuffer(), 'student_attempt.pdf');
    expect(res.status).toBe(403);

    // FLOW-12: Student CANNOT delete files
    res = await request(app).delete(`/api/files/${uploadedFileId}`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(res.status).toBe(403);

    // FLOW-13: Student CANNOT post notices
    res = await request(app).post('/api/notices')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ title:'Fake', body:'Should fail' });
    expect(res.status).toBe(403);

    // FLOW-14: Student CANNOT edit timetable
    res = await request(app).put('/api/timetable')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ data: [['Monday','X','X','X','X','X','X']] });
    expect(res.status).toBe(403);

    // FLOW-15: Student CANNOT access admin stats
    res = await request(app).get('/api/admin/stats')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(res.status).toBe(403);

    // ── PHASE 5: Admin cleans up ───────────────────────────────────
    // FLOW-16: Admin edits the uploaded file
    res = await request(app).put(`/api/files/${uploadedFileId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'CS_Final_2026_v2.pdf', subject: 'Advanced CS' });
    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe('CS_Final_2026_v2.pdf');

    // FLOW-17: Admin deletes the file and it disappears from public
    await request(app).delete(`/api/files/${uploadedFileId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    res = await request(app).get('/api/files?section=answer-scripts');
    expect(res.body.data.find(f => f._id === uploadedFileId)).toBeUndefined();

    // FLOW-18: Admin deletes the notice
    await request(app).delete(`/api/notices/${uploadedNoticeId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    res = await request(app).get('/api/notices');
    expect(res.body.data.find(n => n._id === uploadedNoticeId)).toBeUndefined();

    // FLOW-19: Admin dashboard stats are 0 after all deletes
    res = await request(app).get('/api/admin/stats')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.body.data.answerScriptsCount).toBe(0);
    expect(res.body.data.noticesCount).toBe(0);
  });
});
