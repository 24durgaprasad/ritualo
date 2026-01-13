import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    text: {
        type: String,
        required: true,
        maxlength: [500, 'Comment cannot exceed 500 characters']
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const checkInSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    ritual: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Ritual',
        required: true,
        index: true
    },
    imageUrl: {
        type: String,
        required: [true, 'Proof image is required']
    },
    imagePublicId: {
        type: String,
        default: ''
    },
    note: {
        type: String,
        maxlength: [500, 'Note cannot exceed 500 characters'],
        default: ''
    },
    likes: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    comments: [commentSchema],
    streakAtCheckIn: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

// Indexes for efficient feed queries
checkInSchema.index({ user: 1, createdAt: -1 });
checkInSchema.index({ createdAt: -1 });
checkInSchema.index({ ritual: 1, createdAt: -1 });

// Virtual for like count
checkInSchema.virtual('likeCount').get(function () {
    return this.likes.length;
});

// Virtual for comment count
checkInSchema.virtual('commentCount').get(function () {
    return this.comments.length;
});

// Ensure virtuals are included in JSON
checkInSchema.set('toJSON', { virtuals: true });
checkInSchema.set('toObject', { virtuals: true });

const CheckIn = mongoose.model('CheckIn', checkInSchema);

export default CheckIn;
