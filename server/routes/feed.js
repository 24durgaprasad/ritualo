import express from 'express';
import CheckIn from '../models/CheckIn.js';
import Friend from '../models/Friend.js';
import Ritual from '../models/Ritual.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/feed
// @desc    Get social feed (friends' check-ins)
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const { limit = 20, page = 1 } = req.query;

        // Get user's friends
        const friends = await Friend.getFriends(req.user._id);
        const friendIds = friends.map(f => f._id);

        // Include user's own check-ins and friends' check-ins
        const userIds = [req.user._id, ...friendIds];

        // Get check-ins from friends and self where ritual is visible
        const checkIns = await CheckIn.find({
            user: { $in: userIds }
        })
            .sort({ createdAt: -1 })
            .limit(parseInt(limit))
            .skip((parseInt(page) - 1) * parseInt(limit))
            .populate('user', 'username name profilePhoto')
            .populate('ritual', 'name icon color type visibility')
            .populate('comments.user', 'username name profilePhoto');

        // Filter out private rituals from friends
        const filteredCheckIns = checkIns.filter(checkIn => {
            if (checkIn.user._id.toString() === req.user._id.toString()) {
                return true; // Always show own check-ins
            }
            return checkIn.ritual?.visibility !== 'private';
        });

        const total = await CheckIn.countDocuments({
            user: { $in: userIds }
        });

        res.json({
            success: true,
            count: filteredCheckIns.length,
            total,
            page: parseInt(page),
            pages: Math.ceil(total / parseInt(limit)),
            data: filteredCheckIns
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// @route   GET /api/feed/discover
// @desc    Get public check-ins from all users
// @access  Private
router.get('/discover', protect, async (req, res) => {
    try {
        const { limit = 20, page = 1 } = req.query;

        // Get public check-ins (rituals with public visibility)
        const publicRituals = await Ritual.find({ visibility: 'public' }).select('_id');
        const publicRitualIds = publicRituals.map(r => r._id);

        const checkIns = await CheckIn.find({
            ritual: { $in: publicRitualIds }
        })
            .sort({ createdAt: -1 })
            .limit(parseInt(limit))
            .skip((parseInt(page) - 1) * parseInt(limit))
            .populate('user', 'username name profilePhoto')
            .populate('ritual', 'name icon color type')
            .populate('comments.user', 'username name profilePhoto');

        res.json({
            success: true,
            count: checkIns.length,
            data: checkIns
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// @route   GET /api/feed/stats
// @desc    Get feed stats (friends activity summary)
// @access  Private
router.get('/stats', protect, async (req, res) => {
    try {
        const friends = await Friend.getFriends(req.user._id);
        const friendIds = friends.map(f => f._id);

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Today's check-ins from friends
        const todayCheckIns = await CheckIn.countDocuments({
            user: { $in: friendIds },
            createdAt: { $gte: today }
        });

        // Active streaks among friends
        const activeStreaks = await Ritual.countDocuments({
            user: { $in: friendIds },
            isActive: true,
            currentStreak: { $gt: 0 }
        });

        // Top streakers among friends
        const topStreakers = await Ritual.aggregate([
            { $match: { user: { $in: friendIds }, isActive: true, currentStreak: { $gt: 0 } } },
            { $group: { _id: '$user', totalStreak: { $sum: '$currentStreak' } } },
            { $sort: { totalStreak: -1 } },
            { $limit: 5 },
            {
                $lookup: {
                    from: 'users',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'user'
                }
            },
            { $unwind: '$user' },
            {
                $project: {
                    _id: 1,
                    totalStreak: 1,
                    'user.username': 1,
                    'user.name': 1,
                    'user.profilePhoto': 1
                }
            }
        ]);

        res.json({
            success: true,
            data: {
                friendsCount: friends.length,
                todayCheckIns,
                activeStreaks,
                topStreakers
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

export default router;
