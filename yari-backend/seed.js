import User from './models/User.js';
import Timetable from './models/Timetable.js';
import fs from 'fs';

async function seedDatabase() {
  try {
    // 1. SEED ADMIN USER
    const adminExists = await User.findOne({ studentId: process.env.ADMIN_ID });
    if (!adminExists) {
      await User.create({
        studentId: process.env.ADMIN_ID,       // 'admin'
        password:  process.env.ADMIN_PASSWORD,  // 'admin123' — pre-save hook hashes it
        name:      'Admin',
        role:      'admin',
      });
      console.log('✅ Admin user created');
    } else {
      console.log('✅ Admin user ready');
    }

    // 2. SEED DEFAULT STUDENT
    const studentExists = await User.findOne({ studentId: process.env.STUDENT_ID });
    if (!studentExists) {
      await User.create({
        studentId: process.env.STUDENT_ID,        // '250807165'
        password:  process.env.STUDENT_PASSWORD,   // 'Aditya@1' — hashed by hook
        name:      'Aditya',
        role:      'student',
      });
      console.log('✅ Default student created');
    } else {
      console.log('✅ Default student ready');
    }

    // 3. SEED DEFAULT TIMETABLE
    const ttExists = await Timetable.findOne();
    if (!ttExists) {
      await Timetable.getSingleton(); // creates with default data
      console.log('✅ Timetable created');
    } else {
      console.log('✅ Timetable ready');
    }

    // 4. CREATE UPLOAD DIRECTORIES
    ['uploads/answer-scripts', 'uploads/crt', 'uploads/notices', 'uploads/timetable']
      .forEach((dir) => fs.mkdirSync(dir, { recursive: true }));
    console.log('✅ Upload directories ready');

  } catch (error) {
    console.error('❌ Seed error:', error.message);
  }
}

export default seedDatabase;
