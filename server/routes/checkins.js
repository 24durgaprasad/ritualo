import express from 'express';
import CheckIn from '../models/CheckIn.js';
import Ritual from '../models/Ritual.js';
import Notification from '../models/Notification.js';
import { protect } from '../middleware/auth.js';
import { upload, handleUploadError } from '../middleware/upload.js';
import { updateStreak, updateUserStreakCount } from '../utils/streakEngine.js';

const router = express.Router();

// @route   POST /api/checkins
// @desc    Create a new check-in with proof image
// @access  Private
router.post('/', protect, upload.single('image'), handleUploadError, async (req, res) => {
    try {
        const { ritualId, note } = req.body;

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Proof image is required'
            });
        }

        // Verify ritual exists and belongs to user
        const ritual = await Ritual.findOne({
            _id: ritualId,
            user: req.user._id
        });

        if (!ritual) {
            return res.status(404).json({
                success: false,
                message: 'Ritual not found'
            });
        }

        // Check if already completed today
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (ritual.lastCompletedAt && new Date(ritual.lastCompletedAt) >= today) {
            return res.status(400).json({
                success: false,
                message: 'Ritual already completed today'
            });
        }

        // Update streak
        await updateStreak(ritual);

        // Create check-in
        const imageUrl = `/uploads/${req.file.filename}`;
        const checkIn = await CheckIn.create({
            user: req.user._id,
            ritual: ritual._id,
            imageUrl,
            note: note || '',
            streakAtCheckIn: ritual.currentStreak
        });

        // Update user's total streak count
        await updateUserStreakCount(req.user._id);

        // Populate the check-in with ritual and user info
        await checkIn.populate('ritual', 'name icon color type');
        await checkIn.populate('user', 'username name profilePhoto');

        res.status(201).json({
            success: true,
            data: checkIn
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

// @route   GET /api/checkins
// @desc    Get user's check-ins
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const { limit = 20, page = 1, ritualId } = req.query;
        const query = { user: req.user._id };

        if (ritualId) {
            query.ritual = ritualId;
        }

        const checkIns = await CheckIn.find(query)
            .sort({ createdAt: -1 })
            .limit(parseInt(limit))
            .skip((parseInt(page) - 1) * parseInt(limit))
            .populate('ritual', 'name icon color type')
            .populate('user', 'username name profilePhoto');

        const total = await CheckIn.countDocuments(query);

        res.json({
            success: true,
            count: checkIns.length,
            total,
            page: parseInt(page),
            pages: Math.ceil(total / parseInt(limit)),
            data: checkIns
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// @route   GET /api/checkins/today
// @desc    Get today's check-ins
// @access  Private
router.get('/today', protect, async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const checkIns = await CheckIn.find({
            user: req.user._id,
            createdAt: { $gte: today }
        })
            .populate('ritual', 'name icon color type')
            .sort({ createdAt: -1 });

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

// @route   POST /api/checkins/:id/like
// @desc    Like/unlike a check-in
// @access  Private
router.post('/:id/like', protect, async (req, res) => {
    try {
        const checkIn = await CheckIn.findById(req.params.id);

        if (!checkIn) {
            return res.status(404).json({
                success: false,
                message: 'Check-in not found'
            });
        }

        const likeIndex = checkIn.likes.indexOf(req.user._id);

        if (likeIndex > -1) {
            // Unlike
            checkIn.likes.splice(likeIndex, 1);
        } else {
            // Like
            checkIn.likes.push(req.user._id);

            // Send notification if liking someone else's check-in
            if (checkIn.user.toString() !== req.user._id.toString()) {
                await Notification.createNotification({
                    user: checkIn.user,
                    type: 'like',
                    fromUser: req.user._id,
                    checkIn: checkIn._id,
                    message: `${req.user.name} liked your check-in`
                });
            }
        }

        await checkIn.save();

        res.json({
            success: true,
            data: {
                likes: checkIn.likes,
                likeCount: checkIn.likes.length,
                isLiked: likeIndex === -1
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// @route   POST /api/checkins/:id/comment
// @desc    Add comment to check-in
// @access  Private
router.post('/:id/comment', protect, async (req, res) => {
    try {
        const { text } = req.body;

        if (!text) {
            return res.status(400).json({
                success: false,
                message: 'Comment text is required'
            });
        }

        const checkIn = await CheckIn.findById(req.params.id);

        if (!checkIn) {
            return res.status(404).json({
                success: false,
                message: 'Check-in not found'
            });
        }

        const comment = {
            user: req.user._id,
            text,
            createdAt: new Date()
        };

        checkIn.comments.push(comment);
        await checkIn.save();

        // Send notification if commenting on someone else's check-in
        if (checkIn.user.toString() !== req.user._id.toString()) {
            await Notification.createNotification({
                user: checkIn.user,
                type: 'comment',
                fromUser: req.user._id,
                checkIn: checkIn._id,
                message: `${req.user.name} commented on your check-in`
            });
        }

        // Populate the comment's user
        await checkIn.populate('comments.user', 'username name profilePhoto');

        res.status(201).json({
            success: true,
            data: checkIn.comments
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

export default router;
