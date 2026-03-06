import React, { useState, useEffect, useContext } from 'react';
import { apiServices } from '../Services/api';
import { Button, Avatar, Spinner } from '@heroui/react';
import { AuthContext } from '../context/authcontext';

const CommentReplies = React.forwardRef(({ postId, commentId, userToken, autoOpen = false }, ref) => {
    const { userData } = useContext(AuthContext);
    const [replies, setReplies] = useState([]);
    const [showReplies, setShowReplies] = useState(autoOpen);
    const [isFetching, setIsFetching] = useState(false);
    const [replyText, setReplyText] = useState('');
    const [isReplying, setIsReplying] = useState(false);
    const inputRef = React.useRef(null);

    const fetchReplies = async (forceShow = false) => {
        setIsFetching(true);
        setShowReplies(true);
        try {
            const response = await apiServices.getCommentReplies(postId, commentId, userToken);
            const repliesData = response.replies || response.data?.replies || [];
            setReplies(repliesData);
            setTimeout(() => inputRef.current?.focus(), 100);
        } catch (error) {
            console.error("Failed to fetch replies:", error);
        } finally {
            setIsFetching(false);
        }
    };

    React.useImperativeHandle(ref, () => ({
        openAndFocus: () => fetchReplies(true)
    }));

    useEffect(() => {
        if (autoOpen) {
            fetchReplies(true);
        }
    }, [autoOpen]);

    const handleCreateReply = async () => {
        if (!replyText.trim()) return;
        setIsReplying(true);
        try {
            const response = await apiServices.createReply(postId, commentId, replyText, userToken);
            const newReply = response.reply || response.data?.reply || response.data;
            if (newReply && typeof newReply === 'object') {
                if (!newReply.replyCreator && userData) {
                    newReply.replyCreator = {
                        _id: userData._id,
                        name: userData.name,
                        photo: userData.photo
                    };
                }
                setReplies(prev => [...prev, newReply]);
            }
            setReplyText('');
        } catch (error) {
            console.error("Failed to create reply:", error);
        } finally {
            setIsReplying(false);
        }
    };

    return (
        <div className="mt-1 font-inter">
            <button
                onClick={fetchReplies}
                className="text-[12px] font-bold text-fb-text-secondary hover:underline transition-all"
            >
                {showReplies ? 'Hide Replies' : (replies.length > 0 ? `View ${replies.length} replies` : 'Reply')}
            </button>

            {showReplies && (
                <div className="mt-3 space-y-4 animate-fb-fade-in">
                    {isFetching ? (
                        <div className="flex justify-center py-2">
                            <Spinner size="sm" color="primary" />
                        </div>
                    ) : (
                        <>
                            {replies.map((reply) => reply && (
                                <div key={reply._id} className="flex gap-2 animate-fb-fade-in">
                                    <Avatar
                                        src={reply.replyCreator?.photo || `https://ui-avatars.com/api/?name=${reply.replyCreator?.name || 'User'}&background=1877F2&color=fff`}
                                        size="sm"
                                        className="w-8 h-8 shrink-0 border border-fb-divider shadow-sm"
                                    />
                                    <div className="flex-1">
                                        <div className="bg-fb-bg rounded-2xl px-3 py-2 inline-block max-w-full shadow-sm">
                                            <p className="font-bold text-[12px] text-fb-text-primary leading-tight mb-0.5 hover:underline cursor-pointer">
                                                {reply.replyCreator?.name || 'Anonymous User'}
                                            </p>
                                            <p className="text-[14px] text-fb-text-primary leading-snug">
                                                {reply.content}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-3 px-3 mt-1 text-[11px] font-bold text-fb-text-secondary">
                                            <button className="hover:underline transition-colors hover:text-fb-blue">Like</button>
                                            <button className="hover:underline transition-colors hover:text-fb-blue">Reply</button>
                                            <span className="font-normal">{reply.createdAt ? new Date(reply.createdAt).toLocaleDateString() : ''}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}

                            <div className="flex gap-2 mt-4 ml-2 items-center">
                                <Avatar src={userData?.photo} size="sm" className="w-8 h-8 shadow-sm border border-fb-divider" />
                                <div className="flex-1 relative group/reply">
                                    <input
                                        type="text"
                                        ref={inputRef}
                                        className="w-full bg-fb-bg rounded-full py-1.5 pl-4 pr-10 text-[13px] outline-none placeholder-fb-text-secondary border-none focus:ring-1 focus:ring-fb-divider transition-all"
                                        placeholder={`Reply as ${userData?.name?.split(' ')[0] || 'User'}...`}
                                        value={replyText}
                                        onChange={(e) => setReplyText(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleCreateReply()}
                                        disabled={isReplying}
                                    />
                                    <button
                                        onClick={handleCreateReply}
                                        disabled={isReplying || !replyText.trim()}
                                        className={`absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full transition-all ${replyText.trim() ? 'text-fb-blue hover:bg-fb-blue/10' : 'text-gray-300 opacity-0 group-focus-within/reply:opacity-100'}`}
                                    >
                                        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"></path></svg>
                                    </button>
                                    {isReplying && (
                                        <div className="absolute right-8 top-1.5">
                                            <Spinner size="sm" color="primary" />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </>
                    )}
                </div>
            )}
        </div>
    );
});

export default CommentReplies;
