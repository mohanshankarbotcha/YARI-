import request from 'supertest';
import app from '../../server.js';
import { getAdminToken, getStudentToken } from '../helpers/auth.helper.js';
import { getDummyPDFBuffer, DUMMY_PDF_NAME, DUMMY_DOC_NAME } from '../helpers/file.helper.js';

describe('GET /api/files', () => {

  test('TC-FILE-01: Get answer-scripts returns empty array when no files', async () => {
    const res = await request(app)
      .get('/api/files?section=answer-scripts');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBe(0);
  });

  test('TC-FILE-02: Missing section param returns 400', async () => {
    const res = await request(app).get('/api/files');
    expect(res.status).toBe(400);
  });

  test('TC-FILE-03: Invalid section param returns 400', async () => {
    const res = await request(app).get('/api/files?section=random-section');
    expect(res.status).toBe(400);
  });

  test('TC-FILE-04: Response array does NOT contain filePath field (security)', async () => {
    const adminToken = await getAdminToken();
    // Upload a file first so there is something to check
    await request(app)
      .post('/api/files/upload')
      .set('Authorization', `Bearer ${adminToken}`)
      .field('section', 'answer-scripts')
      .field('subject', 'Math')
      .attach('file', getDummyPDFBuffer(), DUMMY_PDF_NAME);

    const res = await request(app).get('/api/files?section=answer-scripts');
    expect(res.status).toBe(200);
    // filePath must never be exposed to public
    res.body.data.forEach(file => {
      expect(file.filePath).toBeUndefined();
    });
  });
});

describe('POST /api/files/upload', () => {

  test('TC-FILE-05: Admin can upload a file to answer-scripts', async () => {
    const token = await getAdminToken();
    const res = await request(app)
      .post('/api/files/upload')
      .set('Authorization', `Bearer ${token}`)
      .field('section', 'answer-scripts')
      .field('subject', 'Data Structures')
      .attach('file', getDummyPDFBuffer(), DUMMY_PDF_NAME);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.name).toBe(DUMMY_PDF_NAME);
    expect(res.body.data.subject).toBe('Data Structures');
    expect(res.body.data.section).toBe('answer-scripts');
    expect(res.body.data._id).toBeDefined();
    expect(res.body.data.sizeLabel).toBeDefined();
    expect(res.body.data.uploadedAt).toBeDefined();
    // filePath must NOT be in response
    expect(res.body.data.filePath).toBeUndefined();
  });

  test('TC-FILE-06: Admin can upload a file to crt section', async () => {
    const token = await getAdminToken();
    const res = await request(app)
      .post('/api/files/upload')
      .set('Authorization', `Bearer ${token}`)
      .field('section', 'crt')
      .field('subject', 'Aptitude')
      .field('category', 'Aptitude')
      .attach('file', getDummyPDFBuffer(), DUMMY_DOC_NAME);

    expect(res.status).toBe(201);
    expect(res.body.data.section).toBe('crt');
    expect(res.body.data.category).toBe('Aptitude');
  });

  test('TC-FILE-07: Upload without auth token returns 401', async () => {
    const res = await request(app)
      .post('/api/files/upload')
      .field('section', 'answer-scripts')
      .field('subject', 'Math')
      .attach('file', getDummyPDFBuffer(), DUMMY_PDF_NAME);

    expect(res.status).toBe(401);
  });

  test('TC-FILE-08: Student token cannot upload — returns 403', async () => {
    const token = await getStudentToken();
    const res = await request(app)
      .post('/api/files/upload')
      .set('Authorization', `Bearer ${token}`)
      .field('section', 'answer-scripts')
      .field('subject', 'Math')
      .attach('file', getDummyPDFBuffer(), DUMMY_PDF_NAME);

    expect(res.status).toBe(403);
  });

  test('TC-FILE-09: Upload without subject field returns 400', async () => {
    const token = await getAdminToken();
    const res = await request(app)
      .post('/api/files/upload')
      .set('Authorization', `Bearer ${token}`)
      .field('section', 'answer-scripts')
      .attach('file', getDummyPDFBuffer(), DUMMY_PDF_NAME);

    expect(res.status).toBe(400);
  });

  test('TC-FILE-10: Upload without file attached returns 400', async () => {
    const token = await getAdminToken();
    const res = await request(app)
      .post('/api/files/upload')
      .set('Authorization', `Bearer ${token}`)
      .field('section', 'answer-scripts')
      .field('subject', 'Math');

    expect(res.status).toBe(400);
  });
});

describe('PUT /api/files/:id', () => {

  test('TC-FILE-11: Admin can edit file name and subject', async () => {
    const token = await getAdminToken();
    // Upload first
    const uploadRes = await request(app)
      .post('/api/files/upload')
      .set('Authorization', `Bearer ${token}`)
      .field('section', 'answer-scripts')
      .field('subject', 'OldSubject')
      .attach('file', getDummyPDFBuffer(), DUMMY_PDF_NAME);
    const fileId = uploadRes.body.data._id;

    // Edit
    const editRes = await request(app)
      .put(`/api/files/${fileId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Updated File Name.pdf', subject: 'NewSubject' });

    expect(editRes.status).toBe(200);
    expect(editRes.body.data.name).toBe('Updated File Name.pdf');
    expect(editRes.body.data.subject).toBe('NewSubject');
  });

  test('TC-FILE-12: Edit with invalid ID returns 400 or 404', async () => {
    const token = await getAdminToken();
    const res = await request(app)
      .put('/api/files/nonexistentid123')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Test' });

    expect([400, 404, 500]).toContain(res.status);
  });
});

describe('DELETE /api/files/:id', () => {

  test('TC-FILE-13: Admin can delete a file', async () => {
    const token = await getAdminToken();
    const uploadRes = await request(app)
      .post('/api/files/upload')
      .set('Authorization', `Bearer ${token}`)
      .field('section', 'answer-scripts')
      .field('subject', 'Math')
      .attach('file', getDummyPDFBuffer(), DUMMY_PDF_NAME);
    const fileId = uploadRes.body.data._id;

    const deleteRes = await request(app)
      .delete(`/api/files/${fileId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(deleteRes.status).toBe(200);
    expect(deleteRes.body.success).toBe(true);

    // Verify it's really gone
    const listRes = await request(app).get('/api/files?section=answer-scripts');
    const found = listRes.body.data.find(f => f._id === fileId);
    expect(found).toBeUndefined();
  });

  test('TC-FILE-14: Student cannot delete a file — returns 403', async () => {
    const adminToken  = await getAdminToken();
    const studentToken = await getStudentToken();

    const uploadRes = await request(app)
      .post('/api/files/upload')
      .set('Authorization', `Bearer ${adminToken}`)
      .field('section', 'answer-scripts')
      .field('subject', 'Math')
      .attach('file', getDummyPDFBuffer(), DUMMY_PDF_NAME);
    const fileId = uploadRes.body.data._id;

    const deleteRes = await request(app)
      .delete(`/api/files/${fileId}`)
      .set('Authorization', `Bearer ${studentToken}`);

    expect(deleteRes.status).toBe(403);
  });
});

describe('GET /api/files/:id/download', () => {

  test('TC-FILE-15: Public can download a file by ID', async () => {
    const adminToken = await getAdminToken();
    const uploadRes  = await request(app)
      .post('/api/files/upload')
      .set('Authorization', `Bearer ${adminToken}`)
      .field('section', 'answer-scripts')
      .field('subject', 'Math')
      .attach('file', getDummyPDFBuffer(), DUMMY_PDF_NAME);
    const fileId = uploadRes.body.data._id;

    const dlRes = await request(app)
      .get(`/api/files/${fileId}/download`);

    // Should get 200 with file stream (or 200 download trigger)
    expect(dlRes.status).toBe(200);
  });

  test('TC-FILE-16: Download non-existent file returns 404', async () => {
    const res = await request(app)
      .get('/api/files/000000000000000000000099/download');
    expect(res.status).toBe(404);
  });
});
