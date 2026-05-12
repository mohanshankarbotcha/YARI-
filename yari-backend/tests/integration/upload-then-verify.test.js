import request from 'supertest';
import app from '../../server.js';
import { getAdminToken } from '../helpers/auth.helper.js';
import { getDummyPDFBuffer } from '../helpers/file.helper.js';

describe('INTEGRATION: Admin uploads multiple files → Public sees all', () => {
  test('TC-INT-01: Upload 5 answer-script files → all 5 visible publicly', async () => {
    const adminToken = await getAdminToken();
    const filesToUpload = [
      { name: 'DS_Unit1_Solutions.pdf', subject: 'Data Structures' },
      { name: 'OS_MidTerm_Answers.pdf', subject: 'Operating Systems' },
      { name: 'DBMS_Quiz_Solutions.pdf', subject: 'Database Management' },
      { name: 'CN_Assignment_Answers.pdf', subject: 'Computer Networks' },
      { name: 'Math_Final_Solutions.pdf', subject: 'Mathematics' },
    ];

    const uploadedIds = [];
    for (const f of filesToUpload) {
      const res = await request(app).post('/api/files/upload')
        .set('Authorization', `Bearer ${adminToken}`)
        .field('section', 'answer-scripts').field('subject', f.subject)
        .attach('file', getDummyPDFBuffer(), f.name);
      expect(res.status).toBe(201);
      uploadedIds.push(res.body.data._id);
    }

    const publicList = await request(app).get('/api/files?section=answer-scripts');
    expect(publicList.status).toBe(200);
    expect(publicList.body.data.length).toBe(5);

    const returnedNames = publicList.body.data.map(f => f.name);
    filesToUpload.forEach(f => { expect(returnedNames).toContain(f.name); });

    expect(publicList.body.data[0].name).toBe('Math_Final_Solutions.pdf');
    publicList.body.data.forEach(f => {
      expect(f.filePath).toBeUndefined();
      expect(f._id).toBeDefined();
      expect(f.sizeLabel).toBeDefined();
      expect(f.uploadedAt).toBeDefined();
    });
  });

  test('TC-INT-02: Upload 3 CRT files with categories → visible in CRT only', async () => {
    const adminToken = await getAdminToken();
    const crtFiles = [
      { name: 'Aptitude_Numbers.pdf', subject: 'Aptitude', category: 'Aptitude' },
      { name: 'Reasoning_Puzzles.pdf', subject: 'Reasoning', category: 'Reasoning' },
      { name: 'Tech_Interview_QA.pdf', subject: 'Technical', category: 'Technical' },
    ];

    for (const f of crtFiles) {
      await request(app).post('/api/files/upload')
        .set('Authorization', `Bearer ${adminToken}`)
        .field('section', 'crt').field('subject', f.subject).field('category', f.category)
        .attach('file', getDummyPDFBuffer(), f.name);
    }

    const crtList = await request(app).get('/api/files?section=crt');
    expect(crtList.body.data.length).toBe(3);
    const ansList = await request(app).get('/api/files?section=answer-scripts');
    expect(ansList.body.data.length).toBe(0);

    const categories = crtList.body.data.map(f => f.category);
    expect(categories).toContain('Aptitude');
    expect(categories).toContain('Reasoning');
    expect(categories).toContain('Technical');
  });

  test('TC-INT-03: Admin deletes 2 of 5 files → public sees 3 remaining', async () => {
    const adminToken = await getAdminToken();
    const uploadedIds = [];
    for (let i = 1; i <= 5; i++) {
      const res = await request(app).post('/api/files/upload')
        .set('Authorization', `Bearer ${adminToken}`)
        .field('section', 'answer-scripts').field('subject', `Subject ${i}`)
        .attach('file', getDummyPDFBuffer(), `File_${i}.pdf`);
      uploadedIds.push(res.body.data._id);
    }

    await request(app).delete(`/api/files/${uploadedIds[0]}`).set('Authorization', `Bearer ${adminToken}`);
    await request(app).delete(`/api/files/${uploadedIds[1]}`).set('Authorization', `Bearer ${adminToken}`);

    const publicList = await request(app).get('/api/files?section=answer-scripts');
    expect(publicList.body.data.length).toBe(3);
    const ids = publicList.body.data.map(f => f._id);
    expect(ids).not.toContain(uploadedIds[0]);
    expect(ids).not.toContain(uploadedIds[1]);
  });
});
