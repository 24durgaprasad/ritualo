import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { feedAPI, checkInsAPI } from '../services/api';
import {
    Heart, MessageCircle, Flame, Send,
    Compass, Users, Loader2, Zap
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';

const Feed = () => {
    const { user } = useAuth();
    const [feed, setFeed] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('friends');
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);

    useEffect(() => {
        setPage(1);
        setFeed([]);
        fetchFeed(1);
    }, [activeTab]);

    const fetchFeed = async (pageNum) => {
        try {
            setLoading(true);
            const api = activeTab === 'friends' ? feedAPI.get : feedAPI.discover;
            const res = await api({ page: pageNum, limit: 10 });

            if (pageNum === 1) {
                setFeed(res.data.data);
            } else {
                setFeed(prev => [...prev, ...res.data.data]);
            }
            setHasMore(pageNum < res.data.pages);
        } catch (error) {
            toast.error('Failed to load feed');
        } finally {
            setLoading(false);
        }
    };

    const loadMore = () => {
        const nextPage = page + 1;
        setPage(nextPage);
        fetchFeed(nextPage);
    };

    const handleLike = async (checkInId) => {
        try {
            const res = await checkInsAPI.like(checkInId);
            setFeed(feed.map(item => {
                if (item._id === checkInId) {
                    return {
                        ...item,
                        likes: res.data.data.likes,
                        likeCount: res.data.data.likeCount
                    };
                }
                return item;
            }));
        } catch (error) {
            toast.error('Failed to like');
        }
    };

    return (
        <div className="max-w-xl mx-auto space-y-6 fade-in">
            {/* Header */}
            <h1 className="text-2xl font-bold">Feed</h1>

            {/* Tabs */}
            <div className="flex gap-1 p-1 bg-[var(--bg-secondary)] rounded-xl">
                <button
                    onClick={() => setActiveTab('friends')}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'friends'
                            ? 'bg-white text-black'
                            : 'text-gray-500 hover:text-white'
                        }`}
                >
                    <Users className="w-4 h-4" />
                    Friends
                </button>
                <button
                    onClick={() => setActiveTab('discover')}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'discover'
                            ? 'bg-white text-black'
                            : 'text-gray-500 hover:text-white'
                        }`}
                >
                    <Compass className="w-4 h-4" />
                    Discover
                </button>
            </div>

            {/* Feed */}
            {loading && page === 1 ? (
                <div className="flex justify-center py-12">
                    <div className="spinner"></div>
                </div>
            ) : feed.length === 0 ? (
                <div className="card text-center py-16">
                    <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-[var(--bg-secondary)] flex items-center justify-center">
                        <Users className="w-7 h-7 text-gray-500" />
                    </div>
                    <h3 className="font-medium mb-2">No activity yet</h3>
                    <p className="text-gray-500 text-sm">
                        {activeTab === 'friends'
                            ? 'Add friends to see their check-ins'
                            : 'No public check-ins available'}
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {feed.map((checkIn, idx) => (
                        <FeedCard
                            key={checkIn._id}
                            checkIn={checkIn}
                            currentUserId={user?._id}
                            onLike={() => handleLike(checkIn._id)}
                            delay={idx * 0.05}
                        />
                    ))}

                    {hasMore && (
                        <button
                            onClick={loadMore}
                            disabled={loading}
                            className="w-full py-3 text-sm text-gray-500 hover:text-white transition-colors"
                        >
                            {loading ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : 'Load more'}
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};

// Feed card
const FeedCard = ({ checkIn, currentUserId, onLike, delay }) => {
    const [showComments, setShowComments] = useState(false);
    const [commentText, setCommentText] = useState('');
    const [comments, setComments] = useState(checkIn.comments || []);
    const [submitting, setSubmitting] = useState(false);

    const isLiked = checkIn.likes?.includes(currentUserId);
    const likeCount = checkIn.likeCount || checkIn.likes?.length || 0;

    const handleComment = async (e) => {
        e.preventDefault();
        if (!commentText.trim()) return;

        setSubmitting(true);
        try {
            const res = await checkInsAPI.comment(checkIn._id, commentText);
            setComments(res.data.data);
            setCommentText('');
        } catch (error) {
            toast.error('Failed to comment');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="card slide-in" style={{ animationDelay: `${delay}s` }}>
            {/* Header */}
            <div className="flex items-center gap-3 mb-4">
                <Link to={`/profile/${checkIn.user?.username}`}>
                    <div className="w-10 h-10 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border)] flex items-center justify-center overflow-hidden">
                        {checkIn.user?.profilePhoto ? (
                            <img src={checkIn.user.profilePhoto} alt="" className="w-full h-full object-cover" />
                        ) : (
                            <span className="text-sm font-bold">{checkIn.user?.name?.[0]}</span>
                        )}
                    </div>
                </Link>
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                        <Link to={`/profile/${checkIn.user?.username}`} className="font-medium text-sm hover:underline">
                            {checkIn.user?.name}
                        </Link>
                        {checkIn.streakAtCheckIn > 0 && (
                            <span className="flex items-center gap-1 text-xs text-orange-500">
                                <Flame className="w-3 h-3" />
                                {checkIn.streakAtCheckIn}
                            </span>
                        )}
                    </div>
                    <p className="text-xs text-gray-500">
                        {checkIn.ritual?.name} • {formatDistanceToNow(new Date(checkIn.createdAt), { addSuffix: true })}
                    </p>
                </div>
                <div className="text-xs text-blue-400 flex items-center gap-1">
                    <Zap className="w-3 h-3" />
                    +25
                </div>
            </div>

            {/* Image */}
            <div className="relative -mx-6 mb-4">
                <img src={checkIn.imageUrl} alt="" className="w-full max-h-80 object-cover" />
            </div>

            {/* Note */}
            {checkIn.note && (
                <p className="text-sm text-gray-300 mb-4">{checkIn.note}</p>
            )}

            {/* Actions */}
            <div className="flex items-center gap-6 pt-2 border-t border-[var(--border)]">
                <button
                    onClick={onLike}
                    className={`flex items-center gap-2 text-sm transition-colors ${isLiked ? 'text-red-400' : 'text-gray-500 hover:text-red-400'
                        }`}
                >
                    <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                    {likeCount}
                </button>
                <button
                    onClick={() => setShowComments(!showComments)}
                    className="flex items-center gap-2 text-sm text-gray-500 hover:text-white transition-colors"
                >
                    <MessageCircle className="w-4 h-4" />
                    {comments.length}
                </button>
            </div>

            {/* Comments */}
            {showComments && (
                <div className="mt-4 pt-4 border-t border-[var(--border)] space-y-3">
                    {comments.map((comment, idx) => (
                        <div key={idx} className="flex gap-2">
                            <div className="w-6 h-6 rounded bg-[var(--bg-secondary)] flex items-center justify-center text-xs flex-shrink-0">
                                {comment.user?.name?.[0]}
                            </div>
                            <div>
                                <span className="font-medium text-xs">{comment.user?.name}</span>
                                <p className="text-xs text-gray-400">{comment.text}</p>
                            </div>
                        </div>
                    ))}
                    <form onSubmit={handleComment} className="flex gap-2">
                        <input
                            type="text"
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                            className="input-field flex-1 py-2 text-sm"
                            placeholder="Add a comment..."
                        />
                        <button
                            type="submit"
                            disabled={submitting || !commentText.trim()}
                            className="btn-primary py-2 px-3 disabled:opacity-50"
                        >
                            <Send className="w-4 h-4" />
                        </button>
                    </form>
                </div>
            )}
        </div>
    );
};

export default Feed;
