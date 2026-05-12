import request from 'supertest';
import app from '../../server.js';
import User from '../../models/User.js';

// Creates a real admin user in test DB and returns their JWT token
export async function getAdminToken() {
  await User.create({
    studentId: 'admin',
    password:  'admin123',   // pre-save hook hashes it
    name:      'Admin',
    role:      'admin'
  });
  const res = await request(app)
    .post('/api/auth/login')
    .send({ id: 'admin', password: 'admin123', role: 'admin' });
  return res.body.data.token;
}

// Creates a real student user and returns their JWT token
export async function getStudentToken() {
  await User.create({
    studentId: '250807165',
    password:  'Aditya@1',
    name:      'Aditya',
    role:      'student'
  });
  const res = await request(app)
    .post('/api/auth/login')
    .send({ id: '250807165', password: 'Aditya@1', role: 'student' });
  return res.body.data.token;
}
