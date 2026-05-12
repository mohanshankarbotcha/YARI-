import User from '../models/User.js';
import { generateToken } from '../utils/generateToken.js';
import { success, fail } from '../utils/respond.js';

export async function login(req, res, next) {
  try {
    const { id, password, role } = req.body;

    // Validate required fields
    if (!id || !password || !role) {
      return fail(res, 'ID, password, and role are required', 400);
    }

    if (!['student', 'admin'].includes(role)) {
      return fail(res, 'Role must be student or admin', 400);
    }

    // Find user by studentId
    const user = await User.findOne({ studentId: id.trim() });
    if (!user) {
      return fail(res, 'Invalid credentials', 401);
    }

    // Check role matches
    if (role === 'admin' && user.role !== 'admin') {
      return fail(res, 'Invalid credentials', 401);
    }
    if (role === 'student' && user.role !== 'student') {
      return fail(res, 'Invalid credentials', 401);
    }

    // Check password
    const match = await user.comparePassword(password);
    if (!match) {
      return fail(res, 'Invalid credentials', 401);
    }

    // Success — update lastLogin and generate token
    user.lastLogin = new Date();
    await user.save();

    const token = generateToken(user._id, user.role);

    return success(res, {
      token,
      user: {
        id:        user._id.toString(),
        name:      user.name,
        role:      user.role,
        studentId: user.studentId,
        createdAt: user.createdAt.toISOString(),
      },
    }, 'Login successful');
  } catch (err) {
    next(err);
  }
}

export async function logout(req, res) {
  return success(res, {}, 'Logged out successfully');
}

export async function getProfile(req, res, next) {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return fail(res, 'User not found', 404);
    }

    return success(res, {
      id:        user._id.toString(),
      name:      user.name,
      role:      user.role,
      studentId: user.studentId,
      createdAt: user.createdAt.toISOString(),
    });
  } catch (err) {
    next(err);
  }
}
