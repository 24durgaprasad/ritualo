import express from 'express';
import Friend from '../models/Friend.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/friends
// @desc    Get user's friends list
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const friends = await Friend.getFriends(req.user._id);

        res.json({
            success: true,
            count: friends.length,
            data: friends
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// @route   GET /api/friends/requests
// @desc    Get pending friend requests
// @access  Private
router.get('/requests', protect, async (req, res) => {
    try {
        const requests = await Friend.getPendingRequests(req.user._id);

        res.json({
            success: true,
            count: requests.length,
            data: requests
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// @route   GET /api/friends/sent
// @desc    Get sent friend requests
// @access  Private
router.get('/sent', protect, async (req, res) => {
    try {
        const requests = await Friend.find({
            requester: req.user._id,
            status: 'pending'
        }).populate('recipient', 'username name profilePhoto');

        res.json({
            success: true,
            count: requests.length,
            data: requests
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// @route   POST /api/friends/request/:userId
// @desc    Send friend request
// @access  Private
router.post('/request/:userId', protect, async (req, res) => {
    try {
        const recipientId = req.params.userId;

        // Can't friend yourself
        if (recipientId === req.user._id.toString()) {
            return res.status(400).json({
                success: false,
                message: 'Cannot send friend request to yourself'
            });
        }

        // Check if user exists
        const recipient = await User.findById(recipientId);
        if (!recipient) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Check if request already exists
        const existingRequest = await Friend.findOne({
            $or: [
                { requester: req.user._id, recipient: recipientId },
                { requester: recipientId, recipient: req.user._id }
            ]
        });

        if (existingRequest) {
            if (existingRequest.status === 'accepted') {
                return res.status(400).json({
                    success: false,
                    message: 'Already friends'
                });
            }
            return res.status(400).json({
                success: false,
                message: 'Friend request already exists'
            });
        }

        // Create friend request
        const friendRequest = await Friend.create({
            requester: req.user._id,
            recipient: recipientId
        });

        // Send notification
        await Notification.createNotification({
            user: recipientId,
            type: 'friend_request',
            fromUser: req.user._id,
            message: `${req.user.name} sent you a friend request`
        });

        res.status(201).json({
            success: true,
            data: friendRequest
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// @route   PUT /api/friends/accept/:requestId
// @desc    Accept friend request
// @access  Private
router.put('/accept/:requestId', protect, async (req, res) => {
    try {
        const friendRequest = await Friend.findOne({
            _id: req.params.requestId,
            recipient: req.user._id,
            status: 'pending'
        });

        if (!friendRequest) {
            return res.status(404).json({
                success: false,
                message: 'Friend request not found'
            });
        }

        friendRequest.status = 'accepted';
        await friendRequest.save();

        // Notify the requester
        await Notification.createNotification({
            user: friendRequest.requester,
            type: 'friend_accepted',
            fromUser: req.user._id,
            message: `${req.user.name} accepted your friend request`
        });

        res.json({
            success: true,
            data: friendRequest
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// @route   PUT /api/friends/reject/:requestId
// @desc    Reject friend request
// @access  Private
router.put('/reject/:requestId', protect, async (req, res) => {
    try {
        const friendRequest = await Friend.findOne({
            _id: req.params.requestId,
            recipient: req.user._id,
            status: 'pending'
        });

        if (!friendRequest) {
            return res.status(404).json({
                success: false,
                message: 'Friend request not found'
            });
        }

        friendRequest.status = 'rejected';
        await friendRequest.save();

        res.json({
            success: true,
            data: friendRequest
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// @route   DELETE /api/friends/:friendId
// @desc    Remove friend
// @access  Private
router.delete('/:friendId', protect, async (req, res) => {
    try {
        const friendship = await Friend.findOneAndDelete({
            $or: [
                { requester: req.user._id, recipient: req.params.friendId, status: 'accepted' },
                { requester: req.params.friendId, recipient: req.user._id, status: 'accepted' }
            ]
        });

        if (!friendship) {
            return res.status(404).json({
                success: false,
                message: 'Friendship not found'
            });
        }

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
