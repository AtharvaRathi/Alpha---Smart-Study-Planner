import mongoose from 'mongoose';
import { User } from '../models/User';
import { Subject } from '../models/Subject';
import { Task } from '../models/Task';
import { Session } from '../models/Session';
import { Note } from '../models/Note';
import { logger } from '../config/logger';
import { connectDB } from '../config/database';
import dotenv from 'dotenv';

dotenv.config();

const seedDatabase = async () => {
  try {
    await connectDB();
    logger.info('Connected to database for seeding');

    // Clear existing data
    await User.deleteMany({});
    await Subject.deleteMany({});
    await Task.deleteMany({});
    await Session.deleteMany({});
    await Note.deleteMany({});

    // Create demo user
    const demoUser = new User({
      name: 'Demo User',
      email: 'demo@example.com',
      passwordHash: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password: password123
      preferences: {
        theme: 'light',
        notifications: true,
        pomodoroDuration: 25,
        breakDuration: 5,
        longBreakDuration: 15,
        sessionsUntilLongBreak: 4
      },
      streak: {
        current: 5,
        longest: 12,
        lastActiveDate: new Date()
      }
    });
    await demoUser.save();

    // Create subjects
    const subjects = [
      { name: 'Mathematics', color: '#FF6B6B', userId: demoUser._id },
      { name: 'Physics', color: '#4ECDC4', userId: demoUser._id },
      { name: 'Chemistry', color: '#45B7D1', userId: demoUser._id },
      { name: 'Biology', color: '#96CEB4', userId: demoUser._id },
      { name: 'Computer Science', color: '#FFEAA7', userId: demoUser._id }
    ];

    const createdSubjects = await Subject.insertMany(subjects);

    // Create tasks
    const tasks = [
      {
        title: 'Complete calculus homework',
        description: 'Solve differential equations problems 1-10',
        subjectId: createdSubjects[0]._id,
        userId: demoUser._id,
        status: 'todo',
        priority: 'high',
        dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        tags: ['calculus', 'homework']
      },
      {
        title: 'Study quantum mechanics',
        description: 'Review wave-particle duality concepts',
        subjectId: createdSubjects[1]._id,
        userId: demoUser._id,
        status: 'in_progress',
        priority: 'medium',
        tags: ['quantum', 'theory']
      },
      {
        title: 'Organic chemistry lab report',
        description: 'Write report for esterification experiment',
        subjectId: createdSubjects[2]._id,
        userId: demoUser._id,
        status: 'done',
        priority: 'high',
        dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        tags: ['lab', 'report']
      },
      {
        title: 'Data structures implementation',
        description: 'Implement binary search tree in Java',
        subjectId: createdSubjects[4]._id,
        userId: demoUser._id,
        status: 'todo',
        priority: 'medium',
        tags: ['algorithms', 'java']
      }
    ];

    await Task.insertMany(tasks);

    // Create sessions
    const sessions = [
      {
        title: 'Math Study Session',
        subjectId: createdSubjects[0]._id,
        userId: demoUser._id,
        start: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
        end: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000),
        description: 'Focus on calculus problems'
      },
      {
        title: 'Physics Review',
        subjectId: createdSubjects[1]._id,
        userId: demoUser._id,
        start: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        end: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000 + 1.5 * 60 * 60 * 1000),
        description: 'Review thermodynamics'
      }
    ];

    await Session.insertMany(sessions);

    // Create notes
    const notes = [
      {
        title: 'Calculus Formulas',
        content: '# Important Calculus Formulas\n\n## Derivatives\n- Power Rule: d/dx[x^n] = nx^(n-1)\n- Product Rule: d/dx[f*g] = f\'g + fg\'\n- Chain Rule: d/dx[f(g(x))] = f\'(g(x)) * g\'(x)\n\n## Integrals\n- ∫x^n dx = x^(n+1)/(n+1) + C\n- ∫e^x dx = e^x + C',
        subjectId: createdSubjects[0]._id,
        userId: demoUser._id,
        tags: ['formulas', 'calculus']
      },
      {
        title: 'Physics Constants',
        content: '# Physics Constants\n\n- Speed of light: c = 3.00 × 10^8 m/s\n- Planck\'s constant: h = 6.626 × 10^-34 J⋅s\n- Gravitational constant: G = 6.674 × 10^-11 m^3⋅kg^-1⋅s^-2\n- Boltzmann constant: k = 1.381 × 10^-23 J/K',
        subjectId: createdSubjects[1]._id,
        userId: demoUser._id,
        tags: ['constants', 'physics']
      }
    ];

    await Note.insertMany(notes);

    logger.info('Database seeded successfully!');
    logger.info('Demo user credentials:');
    logger.info('Email: demo@example.com');
    logger.info('Password: password123');

  } catch (error) {
    logger.error('Error seeding database:', error);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
};

seedDatabase();
