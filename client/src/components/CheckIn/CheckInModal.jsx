import { useState, useRef } from 'react';
import { checkInsAPI } from '../../services/api';
import { X, Camera, Upload, Loader2, Zap } from 'lucide-react';
import toast from 'react-hot-toast';

const CheckInModal = ({ ritual, onClose, onComplete }) => {
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState(null);
    const [note, setNote] = useState('');
    const [loading, setLoading] = useState(false);
    const fileInputRef = useRef(null);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                toast.error('Image must be less than 5MB');
                return;
            }
            setImage(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!image) {
            toast.error('Please upload proof photo');
            return;
        }

        setLoading(true);
        try {
            await checkInsAPI.create({
                ritualId: ritual._id,
                image,
                note
            });
            onComplete();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to check in');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                onClick={onClose}
            ></div>

            {/* Modal */}
            <div className="relative w-full max-w-md card slide-in">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                            style={{ backgroundColor: `${ritual.color}20` }}
                        >
                            {ritual.icon}
                        </div>
                        <div>
                            <h2 className="font-semibold">{ritual.name}</h2>
                            <p className="text-sm text-gray-500 flex items-center gap-1">
                                <Zap className="w-3 h-3 text-yellow-500" />
                                +25 XP
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-lg hover:bg-[var(--accent-dim)] transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Image upload */}
                    <div>
                        {preview ? (
                            <div className="relative rounded-xl overflow-hidden">
                                <img
                                    src={preview}
                                    alt="Preview"
                                    className="w-full h-56 object-cover"
                                />
                                <button
                                    type="button"
                                    onClick={() => { setImage(null); setPreview(null); }}
                                    className="absolute top-3 right-3 p-2 rounded-lg bg-black/60 hover:bg-black/80 transition-colors"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        ) : (
                            <div
                                onClick={() => fileInputRef.current?.click()}
                                className="border border-dashed border-[var(--border)] rounded-xl p-8 text-center cursor-pointer hover:border-white/30 hover:bg-[var(--accent-dim)] transition-all"
                            >
                                <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-[var(--bg-secondary)] flex items-center justify-center">
                                    <Camera className="w-6 h-6 text-gray-500" />
                                </div>
                                <p className="text-gray-500 text-sm">Upload proof photo</p>
                                <p className="text-xs text-gray-600 mt-1">PNG, JPG up to 5MB</p>
                            </div>
                        )}

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            className="hidden"
                        />
                    </div>

                    {/* Note */}
                    <div>
                        <textarea
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            className="input-field resize-none h-20 text-sm"
                            placeholder="Add a note (optional)"
                            maxLength={500}
                        />
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="btn-secondary flex-1 py-3"
                            disabled={loading}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading || !image}
                            className="btn-primary flex-1 py-3 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <>
                                    <Upload className="w-4 h-4" />
                                    Complete
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CheckInModal;
