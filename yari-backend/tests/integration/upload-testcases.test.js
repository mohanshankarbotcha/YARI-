import request from 'supertest';
import app from '../../server.js';
import { getAdminToken, getStudentToken } from '../helpers/auth.helper.js';
import { getDummyPDFBuffer } from '../helpers/file.helper.js';

describe('UPLOAD TEST CASE 1: File metadata is stored correctly', () => {
  test('TC-UPLOAD-1A: Uploaded file has correct metadata fields', async () => {
    const adminToken = await getAdminToken();
    const res = await request(app).post('/api/files/upload')
      .set('Authorization', `Bearer ${adminToken}`)
      .field('section', 'answer-scripts').field('subject', 'Data Structures')
      .attach('file', getDummyPDFBuffer(), 'DS_MidTerm.pdf');

    const file = res.body.data;
    expect(file.name).toBe('DS_MidTerm.pdf');
    expect(file.subject).toBe('Data Structures');
    expect(file.section).toBe('answer-scripts');
    expect(file.size).toBeGreaterThan(0);
    expect(file.sizeLabel).toMatch(/\d+(\.\d+)? (Bytes|KB|MB|GB)/);
    expect(file.uploadedAt).toBeDefined();
    expect(file._id).toBeDefined();
    expect(file.type).toBeDefined();
    expect(file.filePath).toBeUndefined();
  });

  test('TC-UPLOAD-1B: Uploaded file immediately appears in GET /api/files', async () => {
    const adminToken = await getAdminToken();
    await request(app).post('/api/files/upload')
      .set('Authorization', `Bearer ${adminToken}`)
      .field('section', 'answer-scripts').field('subject', 'Physics')
      .attach('file', getDummyPDFBuffer(), 'Physics_Final.pdf');

    const listRes = await request(app).get('/api/files?section=answer-scripts');
    expect(listRes.body.data.length).toBe(1);
    expect(listRes.body.data[0].name).toBe('Physics_Final.pdf');
    expect(listRes.body.data[0].subject).toBe('Physics');
  });

  test('TC-UPLOAD-1C: sizeLabel is formatted correctly', async () => {
    const adminToken = await getAdminToken();
    const res = await request(app).post('/api/files/upload')
      .set('Authorization', `Bearer ${adminToken}`)
      .field('section', 'crt').field('subject', 'Aptitude')
      .attach('file', getDummyPDFBuffer(), 'aptitude.pdf');

    expect(typeof res.body.data.sizeLabel).toBe('string');
    expect(res.body.data.sizeLabel).not.toBe('0');
    expect(res.body.data.sizeLabel).toMatch(/[A-Z]/);
  });
});

describe('UPLOAD TEST CASE 2: Admin upload visible on public endpoint', () => {
  test('TC-UPLOAD-2A: File uploaded as admin is accessible without token', async () => {
    const adminToken = await getAdminToken();
    const upload = await request(app).post('/api/files/upload')
      .set('Authorization', `Bearer ${adminToken}`)
      .field('section', 'answer-scripts').field('subject', 'Chemistry')
      .attach('file', getDummyPDFBuffer(), 'Chem_Quiz3.pdf');
    const fileId = upload.body.data._id;

    const publicList = await request(app).get('/api/files?section=answer-scripts');
    const found = publicList.body.data.find(f => f._id === fileId);
    expect(found).toBeDefined();
    expect(found.name).toBe('Chem_Quiz3.pdf');
    expect(found.subject).toBe('Chemistry');
  });

  test('TC-UPLOAD-2B: Public can download the uploaded file by ID', async () => {
    const adminToken = await getAdminToken();
    const upload = await request(app).post('/api/files/upload')
      .set('Authorization', `Bearer ${adminToken}`)
      .field('section', 'answer-scripts').field('subject', 'Biology')
      .attach('file', getDummyPDFBuffer(), 'Bio_Notes.pdf');
    const fileId = upload.body.data._id;

    const dlRes = await request(app).get(`/api/files/${fileId}/download`);
    expect(dlRes.status).toBe(200);
  });

  test('TC-UPLOAD-2C: Student account sees admin-uploaded files', async () => {
    const adminToken = await getAdminToken();
    const studentToken = await getStudentToken();
    await request(app).post('/api/files/upload')
      .set('Authorization', `Bearer ${adminToken}`)
      .field('section', 'crt').field('subject', 'Interview Prep').field('category', 'Interview Prep')
      .attach('file', getDummyPDFBuffer(), 'Interview_Tips.pdf');

    const studentView = await request(app).get('/api/files?section=crt')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(studentView.body.data.length).toBe(1);
    expect(studentView.body.data[0].name).toBe('Interview_Tips.pdf');
    expect(studentView.body.data[0].category).toBe('Interview Prep');
  });
});

describe('UPLOAD TEST CASE 3: Upload edge cases and data integrity', () => {
  test('TC-UPLOAD-3A: Uploading 3 files maintains correct count and order', async () => {
    const adminToken = await getAdminToken();
    const files = ['FirstUpload.pdf', 'SecondUpload.pdf', 'ThirdUpload.pdf'];
    for (const name of files) {
      await request(app).post('/api/files/upload')
        .set('Authorization', `Bearer ${adminToken}`)
        .field('section', 'answer-scripts').field('subject', 'General')
        .attach('file', getDummyPDFBuffer(), name);
      await new Promise(r => setTimeout(r, 20));
    }

    const list = await request(app).get('/api/files?section=answer-scripts');
    expect(list.body.data.length).toBe(3);
    expect(list.body.data[0].name).toBe('ThirdUpload.pdf');
    expect(list.body.data[1].name).toBe('SecondUpload.pdf');
    expect(list.body.data[2].name).toBe('FirstUpload.pdf');
  });

  test('TC-UPLOAD-3B: Editing a file name reflects in public list', async () => {
    const adminToken = await getAdminToken();
    const upload = await request(app).post('/api/files/upload')
      .set('Authorization', `Bearer ${adminToken}`)
      .field('section', 'answer-scripts').field('subject', 'Math')
      .attach('file', getDummyPDFBuffer(), 'original_name.pdf');
    const fileId = upload.body.data._id;

    await request(app).put(`/api/files/${fileId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'renamed_file.pdf', subject: 'Advanced Math' });

    const publicList = await request(app).get('/api/files?section=answer-scripts');
    expect(publicList.body.data[0].name).toBe('renamed_file.pdf');
    expect(publicList.body.data[0].subject).toBe('Advanced Math');
  });

  test('TC-UPLOAD-3C: Admin dashboard stats update after upload', async () => {
    const adminToken = await getAdminToken();
    const beforeStats = await request(app).get('/api/admin/stats')
      .set('Authorization', `Bearer ${adminToken}`);
    const before = beforeStats.body.data.answerScriptsCount;

    await request(app).post('/api/files/upload')
      .set('Authorization', `Bearer ${adminToken}`)
      .field('section', 'answer-scripts').field('subject', 'Economics')
      .attach('file', getDummyPDFBuffer(), 'Econ_Notes.pdf');

    const afterStats = await request(app).get('/api/admin/stats')
      .set('Authorization', `Bearer ${adminToken}`);
    const after = afterStats.body.data.answerScriptsCount;
    expect(after).toBe(before + 1);
  });
});
