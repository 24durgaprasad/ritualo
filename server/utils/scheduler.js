import cron from 'node-cron';
import { checkMissedRituals, sendStreakAtRiskNotifications } from './streakEngine.js';

/**
 * Initialize scheduled tasks
 */
export const initScheduler = () => {
    // Check for missed rituals at 1 AM every day
    cron.schedule('0 1 * * *', async () => {
        console.log('Running missed rituals check...');
        try {
            await checkMissedRituals();
            console.log('Missed rituals check completed');
        } catch (error) {
            console.error('Error checking missed rituals:', error);
        }
    });

    // Send streak at risk notifications at 8 PM every day
    cron.schedule('0 20 * * *', async () => {
        console.log('Sending streak at risk notifications...');
        try {
            await sendStreakAtRiskNotifications();
            console.log('Streak at risk notifications sent');
        } catch (error) {
            console.error('Error sending streak notifications:', error);
        }
    });

    console.log('Scheduler initialized');
};
