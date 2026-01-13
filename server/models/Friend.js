import mongoose from 'mongoose';

const friendSchema = new mongoose.Schema({
    requester: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    recipient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'accepted', 'rejected'],
        default: 'pending'
    }
}, {
    timestamps: true
});

// Compound index for efficient friend lookups
friendSchema.index({ requester: 1, recipient: 1 }, { unique: true });
friendSchema.index({ recipient: 1, status: 1 });
friendSchema.index({ requester: 1, status: 1 });

// Static method to check if two users are friends
friendSchema.statics.areFriends = async function (userId1, userId2) {
    const friendship = await this.findOne({
        $or: [
            { requester: userId1, recipient: userId2, status: 'accepted' },
            { requester: userId2, recipient: userId1, status: 'accepted' }
        ]
    });
    return !!friendship;
};

// Static method to get all friends of a user
friendSchema.statics.getFriends = async function (userId) {
    const friendships = await this.find({
        $or: [
            { requester: userId, status: 'accepted' },
            { recipient: userId, status: 'accepted' }
        ]
    }).populate('requester recipient', 'username name profilePhoto');

    return friendships.map(f => {
        return f.requester._id.toString() === userId.toString()
            ? f.recipient
            : f.requester;
    });
};

// Static method to get pending friend requests for a user
friendSchema.statics.getPendingRequests = async function (userId) {
    return await this.find({
        recipient: userId,
        status: 'pending'
    }).populate('requester', 'username name profilePhoto');
};

const Friend = mongoose.model('Friend', friendSchema);

export default Friend;
