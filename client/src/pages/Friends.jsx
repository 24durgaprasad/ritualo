import { useState, useEffect } from 'react';
import { friendsAPI, userAPI } from '../services/api';
import {
    Users, UserPlus, UserMinus, Search, Check, X,
    Clock, Send, Loader2
} from 'lucide-react';
import toast from 'react-hot-toast';

const Friends = () => {
    const [activeTab, setActiveTab] = useState('friends');
    const [friends, setFriends] = useState([]);
    const [requests, setRequests] = useState([]);
    const [sent, setSent] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searching, setSearching] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            if (searchQuery.length >= 2) {
                searchUsers();
            } else {
                setSearchResults([]);
            }
        }, 300);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    const fetchData = async () => {
        try {
            const [friendsRes, requestsRes, sentRes] = await Promise.all([
                friendsAPI.getAll(),
                friendsAPI.getRequests(),
                friendsAPI.getSent()
            ]);
            setFriends(friendsRes.data.data);
            setRequests(requestsRes.data.data);
            setSent(sentRes.data.data);
        } catch (error) {
            toast.error('Failed to load friends');
        } finally {
            setLoading(false);
        }
    };

    const searchUsers = async () => {
        setSearching(true);
        try {
            const res = await userAPI.searchUsers(searchQuery);
            // Filter out existing friends and pending requests
            const friendIds = friends.map(f => f._id);
            const sentIds = sent.map(s => s.recipient._id);
            const requestIds = requests.map(r => r.requester._id);
            const excluded = [...friendIds, ...sentIds, ...requestIds];

            setSearchResults(res.data.data.filter(u => !excluded.includes(u._id)));
        } catch (error) {
            console.error('Search failed');
        } finally {
            setSearching(false);
        }
    };

    const handleSendRequest = async (userId) => {
        try {
            await friendsAPI.sendRequest(userId);
            setSearchResults(searchResults.filter(u => u._id !== userId));
            toast.success('Friend request sent!');
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to send request');
        }
    };

    const handleAcceptRequest = async (requestId) => {
        try {
            await friendsAPI.acceptRequest(requestId);
            toast.success('Friend request accepted!');
            fetchData();
        } catch (error) {
            toast.error('Failed to accept request');
        }
    };

    const handleRejectRequest = async (requestId) => {
        try {
            await friendsAPI.rejectRequest(requestId);
            setRequests(requests.filter(r => r._id !== requestId));
            toast.success('Request rejected');
        } catch (error) {
            toast.error('Failed to reject request');
        }
    };

    const handleRemoveFriend = async (friendId) => {
        if (!confirm('Are you sure you want to remove this friend?')) return;
        try {
            await friendsAPI.removeFriend(friendId);
            setFriends(friends.filter(f => f._id !== friendId));
            toast.success('Friend removed');
        } catch (error) {
            toast.error('Failed to remove friend');
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto space-y-6 fade-in">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold gradient-text">Friends</h1>
                <p className="text-gray-400 mt-1">Connect for accountability</p>
            </div>

            {/* Search */}
            <div className="card">
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="input-field pl-12"
                        placeholder="Search by username or name..."
                    />
                    {searching && (
                        <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 animate-spin" />
                    )}
                </div>

                {/* Search results */}
                {searchResults.length > 0 && (
                    <div className="mt-4 space-y-3">
                        <h3 className="text-sm font-medium text-gray-400">Search Results</h3>
                        {searchResults.map((user) => (
                            <UserCard
                                key={user._id}
                                user={user}
                                action={
                                    <button
                                        onClick={() => handleSendRequest(user._id)}
                                        className="btn-primary py-2 px-4 flex items-center gap-2"
                                    >
                                        <UserPlus className="w-4 h-4" />
                                        <span className="hidden sm:inline">Add</span>
                                    </button>
                                }
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Tabs */}
            <div className="flex gap-2 p-1 bg-white/5 rounded-xl">
                {[
                    { id: 'friends', label: 'Friends', count: friends.length },
                    { id: 'requests', label: 'Requests', count: requests.length },
                    { id: 'sent', label: 'Sent', count: sent.length }
                ].map(({ id, label, count }) => (
                    <button
                        key={id}
                        onClick={() => setActiveTab(id)}
                        className={`flex-1 py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2 ${activeTab === id
                                ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white'
                                : 'text-gray-400 hover:text-white'
                            }`}
                    >
                        {label}
                        {count > 0 && (
                            <span className={`px-2 py-0.5 rounded-full text-xs ${activeTab === id ? 'bg-white/20' : 'bg-white/10'
                                }`}>
                                {count}
                            </span>
                        )}
                    </button>
                ))}
            </div>

            {/* Content */}
            <div className="card">
                {activeTab === 'friends' && (
                    <>
                        {friends.length === 0 ? (
                            <EmptyState
                                icon={Users}
                                title="No friends yet"
                                description="Search for users to add as friends"
                            />
                        ) : (
                            <div className="space-y-3">
                                {friends.map((friend) => (
                                    <UserCard
                                        key={friend._id}
                                        user={friend}
                                        action={
                                            <button
                                                onClick={() => handleRemoveFriend(friend._id)}
                                                className="p-2 rounded-lg hover:bg-white/10 text-gray-400 hover:text-red-400 transition-colors"
                                                title="Remove friend"
                                            >
                                                <UserMinus className="w-5 h-5" />
                                            </button>
                                        }
                                    />
                                ))}
                            </div>
                        )}
                    </>
                )}

                {activeTab === 'requests' && (
                    <>
                        {requests.length === 0 ? (
                            <EmptyState
                                icon={Clock}
                                title="No pending requests"
                                description="When someone sends you a request, it will appear here"
                            />
                        ) : (
                            <div className="space-y-3">
                                {requests.map((request) => (
                                    <UserCard
                                        key={request._id}
                                        user={request.requester}
                                        action={
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => handleAcceptRequest(request._id)}
                                                    className="p-2 rounded-lg bg-green-500/20 text-green-400 hover:bg-green-500/30 transition-colors"
                                                    title="Accept"
                                                >
                                                    <Check className="w-5 h-5" />
                                                </button>
                                                <button
                                                    onClick={() => handleRejectRequest(request._id)}
                                                    className="p-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"
                                                    title="Reject"
                                                >
                                                    <X className="w-5 h-5" />
                                                </button>
                                            </div>
                                        }
                                    />
                                ))}
                            </div>
                        )}
                    </>
                )}

                {activeTab === 'sent' && (
                    <>
                        {sent.length === 0 ? (
                            <EmptyState
                                icon={Send}
                                title="No sent requests"
                                description="Your pending friend requests will appear here"
                            />
                        ) : (
                            <div className="space-y-3">
                                {sent.map((request) => (
                                    <UserCard
                                        key={request._id}
                                        user={request.recipient}
                                        action={
                                            <span className="text-sm text-gray-400 flex items-center gap-1">
                                                <Clock className="w-4 h-4" />
                                                Pending
                                            </span>
                                        }
                                    />
                                ))}
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

// User card component
const UserCard = ({ user, action }) => (
    <div className="flex items-center gap-4 p-3 rounded-xl hover:bg-white/5 transition-colors">
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center overflow-hidden flex-shrink-0">
            {user.profilePhoto ? (
                <img src={user.profilePhoto} alt={user.name} className="w-full h-full object-cover" />
            ) : (
                <span className="text-lg font-bold">{user.name?.[0]?.toUpperCase()}</span>
            )}
        </div>
        <div className="flex-1 min-w-0">
            <h3 className="font-medium truncate">{user.name}</h3>
            <p className="text-sm text-gray-400 truncate">@{user.username}</p>
        </div>
        {action}
    </div>
);

// Empty state component
const EmptyState = ({ icon: Icon, title, description }) => (
    <div className="text-center py-12">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-600/20 flex items-center justify-center">
            <Icon className="w-8 h-8 text-indigo-400" />
        </div>
        <h3 className="text-lg font-medium mb-2">{title}</h3>
        <p className="text-gray-400">{description}</p>
    </div>
);

export default Friends;
