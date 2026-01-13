import mongoose from 'mongoose';

const ritualSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    name: {
        type: String,
        required: [true, 'Ritual name is required'],
        trim: true,
        maxlength: [100, 'Ritual name cannot exceed 100 characters']
    },
    description: {
        type: String,
        maxlength: [300, 'Description cannot exceed 300 characters'],
        default: ''
    },
    type: {
        type: String,
        enum: ['Study', 'Fitness', 'Work', 'Mental Health', 'Creativity', 'Other'],
        default: 'Other'
    },
    frequency: {
        type: String,
        enum: ['daily', 'weekly'],
        default: 'daily'
    },
    visibility: {
        type: String,
        enum: ['private', 'friends', 'public'],
        default: 'friends'
    },
    icon: {
        type: String,
        default: '📝'
    },
    color: {
        type: String,
        default: '#6366f1'
    },
    startDate: {
        type: Date,
        default: Date.now
    },
    currentStreak: {
        type: Number,
        default: 0
    },
    bestStreak: {
        type: Number,
        default: 0
    },
    lastCompletedAt: {
        type: Date,
        default: null
    },
    totalCompletions: {
        type: Number,
        default: 0
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Index for efficient queries
ritualSchema.index({ user: 1, isActive: 1 });
ritualSchema.index({ user: 1, createdAt: -1 });

// Virtual to check if ritual is completed today
ritualSchema.virtual('isCompletedToday').get(function () {
    if (!this.lastCompletedAt) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const lastCompleted = new Date(this.lastCompletedAt);
    lastCompleted.setHours(0, 0, 0, 0);
    return today.getTime() === lastCompleted.getTime();
});

// Ensure virtuals are included in JSON
ritualSchema.set('toJSON', { virtuals: true });
ritualSchema.set('toObject', { virtuals: true });

const Ritual = mongoose.model('Ritual', ritualSchema);

export default Ritual;
