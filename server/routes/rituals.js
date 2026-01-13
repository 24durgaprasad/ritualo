import express from 'express';
import Ritual from '../models/Ritual.js';
import { protect } from '../middleware/auth.js';
import { updateUserStreakCount } from '../utils/streakEngine.js';

const router = express.Router();

// @route   GET /api/rituals
// @desc    Get all rituals for current user
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const { active } = req.query;
        const query = { user: req.user._id };

        if (active === 'true') {
            query.isActive = true;
        }

        const rituals = await Ritual.find(query).sort({ createdAt: -1 });

        res.json({
            success: true,
            count: rituals.length,
            data: rituals
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// @route   GET /api/rituals/today
// @desc    Get today's rituals with completion status
// @access  Private
router.get('/today', protect, async (req, res) => {
    try {
        const rituals = await Ritual.find({
            user: req.user._id,
            isActive: true,
            frequency: 'daily'
        }).sort({ createdAt: -1 });

        // Mark which ones are completed today
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const ritualsWithStatus = rituals.map(ritual => {
            const ritualObj = ritual.toObject();
            ritualObj.isCompletedToday = ritual.lastCompletedAt
                ? new Date(ritual.lastCompletedAt) >= today
                : false;
            return ritualObj;
        });

        const completed = ritualsWithStatus.filter(r => r.isCompletedToday).length;
        const pending = ritualsWithStatus.filter(r => !r.isCompletedToday).length;

        res.json({
            success: true,
            data: {
                rituals: ritualsWithStatus,
                stats: { total: rituals.length, completed, pending }
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// @route   GET /api/rituals/:id
// @desc    Get single ritual
// @access  Private
router.get('/:id', protect, async (req, res) => {
    try {
        const ritual = await Ritual.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!ritual) {
            return res.status(404).json({
                success: false,
                message: 'Ritual not found'
            });
        }

        res.json({
            success: true,
            data: ritual
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// @route   POST /api/rituals
// @desc    Create a new ritual
// @access  Private
router.post('/', protect, async (req, res) => {
    try {
        const { name, description, type, frequency, visibility, icon, color } = req.body;

        const ritual = await Ritual.create({
            user: req.user._id,
            name,
            description,
            type,
            frequency,
            visibility,
            icon,
            color
        });

        // Update user's active rituals count
        await updateUserStreakCount(req.user._id);

        res.status(201).json({
            success: true,
            data: ritual
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

// @route   PUT /api/rituals/:id
// @desc    Update a ritual
// @access  Private
router.put('/:id', protect, async (req, res) => {
    try {
        const { name, description, type, frequency, visibility, icon, color, isActive } = req.body;

        let ritual = await Ritual.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!ritual) {
            return res.status(404).json({
                success: false,
                message: 'Ritual not found'
            });
        }

        ritual = await Ritual.findByIdAndUpdate(
            req.params.id,
            { name, description, type, frequency, visibility, icon, color, isActive },
            { new: true, runValidators: true }
        );

        // Update user's active rituals count
        await updateUserStreakCount(req.user._id);

        res.json({
            success: true,
            data: ritual
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

// @route   DELETE /api/rituals/:id
// @desc    Delete a ritual
// @access  Private
router.delete('/:id', protect, async (req, res) => {
    try {
        const ritual = await Ritual.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!ritual) {
            return res.status(404).json({
                success: false,
                message: 'Ritual not found'
            });
        }

        await ritual.deleteOne();

        // Update user's active rituals count
        await updateUserStreakCount(req.user._id);

        res.json({
            success: true,
            data: {}
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

export default router;
