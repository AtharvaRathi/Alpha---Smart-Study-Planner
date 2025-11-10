import cron from 'node-cron';
import { User } from '../models/User';
import { PomodoroLog } from '../models/PomodoroLog';
import { Task } from '../models/Task';
import { AnalyticsSnapshot } from '../models/AnalyticsSnapshot';
import { logger } from '../config/logger';
import dayjs from 'dayjs';

export const startCronJobs = () => {
  // Daily job at midnight to update streaks and create analytics snapshots
  cron.schedule('0 0 * * *', async () => {
    try {
      logger.info('Running daily cron job: updating streaks and analytics');

      await updateStreaks();
      await createAnalyticsSnapshots();

      logger.info('Daily cron job completed successfully');
    } catch (error) {
      logger.error('Error in daily cron job:', error);
    }
  });

  logger.info('Cron jobs scheduled');
};

const updateStreaks = async () => {
  try {
    const yesterday = dayjs().subtract(1, 'day').startOf('day');
    const today = dayjs().startOf('day');

    // Find users who had activity yesterday but not today
    const usersWithYesterdayActivity = await PomodoroLog.distinct('userId', {
      startedAt: {
        $gte: yesterday.toDate(),
        $lt: today.toDate()
      }
    });

    // Reset streaks for users who didn't have activity today
    await User.updateMany(
      {
        _id: { $nin: usersWithYesterdayActivity },
        'streak.lastActiveDate': {
          $lt: today.toDate()
        }
      },
      {
        $set: {
          'streak.current': 0,
          'streak.lastActiveDate': null
        }
      }
    );

    logger.info(`Updated streaks for ${usersWithYesterdayActivity.length} active users`);
  } catch (error) {
    logger.error('Error updating streaks:', error);
  }
};

const createAnalyticsSnapshots = async () => {
  try {
    const yesterday = dayjs().subtract(1, 'day').startOf('day');
    const today = dayjs().startOf('day');

    // Get all users
    const users = await User.find({}, '_id');

    for (const user of users) {
      try {
        // Calculate focus time for yesterday
        const focusStats = await PomodoroLog.aggregate([
          {
            $match: {
              userId: user._id,
              type: 'focus',
              startedAt: {
                $gte: yesterday.toDate(),
                $lt: today.toDate()
              }
            }
          },
          {
            $group: {
              _id: '$subjectId',
              focusMins: { $sum: '$durationMins' }
            }
          },
          {
            $group: {
              _id: null,
              totalFocusMins: { $sum: '$focusMins' },
              perSubject: {
                $push: {
                  subjectId: '$_id',
                  focusMins: '$focusMins'
                }
              }
            }
          }
        ]);

        // Count tasks completed yesterday
        const tasksCompleted = await Task.countDocuments({
          userId: user._id,
          status: 'done',
          updatedAt: {
            $gte: yesterday.toDate(),
            $lt: today.toDate()
          }
        });

        // Count sessions for yesterday
        const sessionsCount = await PomodoroLog.countDocuments({
          userId: user._id,
          startedAt: {
            $gte: yesterday.toDate(),
            $lt: today.toDate()
          }
        });

        const snapshotData = focusStats[0] || {
          totalFocusMins: 0,
          perSubject: []
        };

        // Create or update analytics snapshot
        await AnalyticsSnapshot.findOneAndUpdate(
          {
            userId: user._id,
            date: yesterday.format('YYYY-MM-DD')
          },
          {
            userId: user._id,
            date: yesterday.format('YYYY-MM-DD'),
            totalFocusMins: snapshotData.totalFocusMins,
            tasksCompleted,
            sessionsCount,
            perSubject: snapshotData.perSubject
          },
          { upsert: true, new: true }
        );
      } catch (userError) {
        logger.error(`Error creating analytics snapshot for user ${user._id}:`, userError);
      }
    }

    logger.info(`Created analytics snapshots for ${users.length} users`);
  } catch (error) {
    logger.error('Error creating analytics snapshots:', error);
  }
};
