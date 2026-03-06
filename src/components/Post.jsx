import React, { useState, useRef, useContext } from 'react'
import { Link } from 'react-router-dom'
import { AuthContext } from '../context/authcontext'
import { apiServices } from '../Services/api'
import { Button, Avatar, Dropdown, DropdownTrigger, DropdownMenu, DropdownItem } from '@heroui/react'
import CommentReplies from './CommentReplies';
import Swal from 'sweetalert2';

export default function Post({ post, onPostUpdate, onPostDelete }) {
    const { userToken, userId, userData } = useContext(AuthContext);
    const [isEditing, setIsEditing] = useState(false);
    const [editBody, setEditBody] = useState(post.body || '');
    const [editImage, setEditImage] = useState(null);
    const [editImagePreview, setEditImagePreview] = useState(post.image || null);
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [commentText, setCommentText] = useState('');
    const [isCommenting, setIsCommenting] = useState(false);
    const [localCommentsCount, setLocalCommentsCount] = useState(post.commentsCount || 0);
    const [isEditingComment, setIsEditingComment] = useState(false);
    const [editCommentContent, setEditCommentContent] = useState('');
    const [isSharing, setIsSharing] = useState(false);
    const [isLiked, setIsLiked] = useState(post.isLiked || false);
    const [localLikesCount, setLocalLikesCount] = useState(post.likesCount || 0);
    const [isLiking, setIsLiking] = useState(false);
    const [showTopCommentReplies, setShowTopCommentReplies] = useState(false);
    const commentRepliesRef = useRef(null);

    const fileInputRef = useRef(null);
    const isMyPost = userId && post.user?._id === userId;

    const handleLike = async () => {
        if (isLiking) return;
        const newLiked = !isLiked;
        setIsLiked(newLiked);
        setLocalLikesCount(prev => newLiked ? prev + 1 : prev - 1);
        try {
            setIsLiking(true);
            await apiServices.likePost(post._id, userToken);
        } catch (error) {
            setIsLiked(!newLiked);
            setLocalLikesCount(prev => newLiked ? prev - 1 : prev + 1);
        } finally {
            setIsLiking(false);
        }
    };

    const handleShare = async () => {
    try {
        setIsSharing(true);

        await apiServices.sharePost(post._id, userToken);

        Swal.fire({
            icon: "success",
            title: "Shared!",
            text: "Post shared successfully.",
            timer: 1500,
            showConfirmButton: false
        });

    } catch (error) {
        Swal.fire({
            icon: "error",
            title: "Oops...",
            text: "Failed to share post."
        });
    } finally {
        setIsSharing(false);
    }
};

    const handleDelete = async () => {
        const result = await Swal.fire({
            title: "Delete this post?",
            text: "You won't be able to revert this!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#d33",
            cancelButtonColor: "#3085d6",
            confirmButtonText: "Yes, delete it!"
        });

        if (!result.isConfirmed) return;

        try {
            setIsLoading(true);
            await apiServices.deletePost(post._id, userToken);

            Swal.fire({
                title: "Deleted!",
                text: "Your post has been deleted.",
                icon: "success",
                timer: 1500,
                showConfirmButton: false
            });

            if (onPostDelete) onPostDelete(post._id);

        } catch (error) {
            Swal.fire("Error", "Failed to delete post", "error");
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreateComment = async () => {
        if (!commentText.trim()) return;
        setIsCommenting(true);
        try {
            await apiServices.createComment(post._id, commentText, userToken);
            setCommentText('');
            setLocalCommentsCount(prev => prev + 1);
            if (onPostUpdate) onPostUpdate(post._id);
        } catch (error) {
            alert("Failed to post comment.");
        } finally {
            setIsCommenting(false);
        }
    };

    const handleUpdateComment = async () => {
        if (!editCommentContent.trim()) return;
        setIsLoading(true);
        try {
            await apiServices.updateComment(post._id, post.topComment._id, editCommentContent, userToken);
            post.topComment.content = editCommentContent;
            setIsEditingComment(false);
        } catch (error) {
            alert("Failed to update comment");
        } finally {
            setIsLoading(false);
        }
    };

    const handleDeleteComment = async () => {
        const result = await Swal.fire({
            title: 'Delete this comment?',
            text: "You won't be able to revert this!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Yes, delete it!'
        });

        if (!result.isConfirmed) return;

        setIsLoading(true);
        try {
            await apiServices.deleteComment(post._id, post.topComment._id, userToken);
            post.topComment = null;
            setLocalCommentsCount(prev => prev - 1);
            Swal.fire({
                title: 'Deleted!',
                text: 'Your comment has been deleted.',
                icon: 'success',
                timer: 1500,
                showConfirmButton: false
            });
        } catch (error) {
            Swal.fire('Error', 'Failed to delete comment', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    const handleLikeComment = async (commentId) => {
        if (!post.topComment) return;

       
        const isCurrentlyLiked = post.topComment.likes?.includes(userId);
        let newLikes = [...(post.topComment.likes || [])];

        if (isCurrentlyLiked) {
            newLikes = newLikes.filter(id => id !== userId);
        } else {
            newLikes.push(userId);
        }

        post.topComment.likes = newLikes;
      
        setLocalCommentsCount(prev => prev); 

        try {
            await apiServices.likeComment(post._id, commentId, userToken);
        } catch (error) {
            if (isCurrentlyLiked) {
                post.topComment.likes.push(userId);
            } else {
                post.topComment.likes = post.topComment.likes.filter(id => id !== userId);
            }
            setLocalCommentsCount(prev => prev);
            console.error("Failed to like comment", error);
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            setIsSaving(true);
            const formData = new FormData();
            if (editBody.trim()) formData.append('body', editBody);
            if (editImage instanceof File) formData.append('image', editImage);
            await apiServices.updatePost(post._id, formData, userToken);
            setIsEditing(false);
            if (onPostUpdate) onPostUpdate(post._id);
        } catch (error) {
            alert("Failed to update post");
        } finally {
            setIsSaving(false);
        }
    };

    const userAvatar = post.user?.photo || `https://ui-avatars.com/api/?name=${post.user?.name || 'User'}&background=random`;

    return (
        <article className="bg-white rounded-xl shadow-fb w-full max-w-[680px] mx-auto overflow-hidden relative animate-fb-fade-in group/post">
            {isSaving && (
                <div className="absolute inset-0 bg-white/70 backdrop-blur-[2px] z-50 flex items-center justify-center">
                    <div className="flex flex-col items-center gap-3">
                        <div className="w-8 h-8 border-4 border-fb-blue border-t-transparent rounded-full animate-spin"></div>
                        <span className="text-fb-blue font-bold">Saving...</span>
                    </div>
                </div>
            )}

            {/* Header */}
            <div className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Avatar src={userAvatar} className="w-10 h-10 border border-gray-100 shadow-sm" />
                    <div>
                        <h3 className="font-bold text-fb-text-primary hover:underline cursor-pointer leading-tight">
                            {post.user?.name || 'Anonymous User'}
                        </h3>
                        <p className="text-fb-text-secondary text-[13px]">
                            {new Date(post.createdAt).toLocaleDateString()}
                        </p>
                    </div>
                </div>
                {isMyPost && (
                    <Dropdown placement="bottom-end">
                        <DropdownTrigger>
                            <Button isIconOnly variant="light" size="sm" className="text-fb-text-secondary rounded-full h-9 w-9 hover:bg-fb-bg">
                                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><circle cx="12" cy="12" r="2.5"></circle><circle cx="19" cy="12" r="2.5"></circle><circle cx="5" cy="12" r="2.5"></circle></svg>
                            </Button>
                        </DropdownTrigger>
                        <DropdownMenu aria-label="Post Actions">
                            <DropdownItem key="edit" onClick={() => setIsEditing(true)} startContent={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>}>
                                Edit Post
                            </DropdownItem>
                            <DropdownItem key="delete" className="text-danger" color="danger" onClick={handleDelete} startContent={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-4v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>}>
                                Delete Post
                            </DropdownItem>
                        </DropdownMenu>
                    </Dropdown>
                )}
            </div>

            {/* Content */}
            <div className="px-4 pb-3">
                {isEditing ? (
                    <form onSubmit={handleUpdate} className="space-y-3 animate-fb-fade-in">
                        <textarea
                            className="w-full bg-fb-bg rounded-xl p-3 outline-none focus:ring-1 focus:ring-fb-blue resize-none min-h-[100px] transition-all"
                            value={editBody}
                            onChange={(e) => setEditBody(e.target.value)}
                        />
                        <div className="flex justify-end gap-2">
                            <Button size="sm" variant="flat" onClick={() => setIsEditing(false)} className="font-semibold px-4">Cancel</Button>
                            <Button size="sm" className="bg-fb-blue text-white font-semibold px-6" type="submit">Save</Button>
                        </div>
                    </form>
                ) : (
                    <p className="text-fb-text-primary text-[15px] whitespace-pre-wrap">{post.body}</p>
                )}
            </div>

            {post.image && !isEditing && (
                <div className="bg-fb-bg border-y border-gray-100 mb-1 overflow-hidden">
                    <img src={post.image} alt="Post" className="w-full h-auto max-h-[600px] object-contain mx-auto transition-transform hover:scale-[1.01] duration-500" />
                </div>
            )}

            {/* Stats */}
            <div className="px-4 py-2 flex items-center justify-between border-b border-fb-divider mx-4">
                <div className="flex items-center gap-1.5">
                    <div className="bg-fb-blue rounded-full p-1 shadow-sm">
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="white"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" /></svg>
                    </div>
                    <span className="text-fb-text-secondary text-[14px] font-medium">{localLikesCount}</span>
                </div>
                <div className="text-fb-text-secondary text-[14px]">
                    <span className="hover:underline cursor-pointer">{localCommentsCount} comments</span>
                    <span className="mx-1">•</span>
                    <span className="hover:underline cursor-pointer">{post.shareCount || 0} shares</span>
                </div>
            </div>

            {/* Actions */}
            <div className="px-4 py-1 flex items-center justify-between gap-1">
                <button
                    onClick={handleLike}
                    className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg hover:bg-fb-bg transition-colors ${isLiked ? 'text-fb-blue' : 'text-fb-text-secondary'} font-semibold text-[14px]`}
                >
                    <svg viewBox="0 0 24 24" width="20" height="20" fill={isLiked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" /></svg>
                    Like
                </button>
                <button
                    className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg hover:bg-fb-bg transition-colors text-fb-text-secondary font-semibold text-[14px]"
                    onClick={() => document.getElementById(`comment-input-${post._id}`).focus()}
                >
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" /></svg>
                    Comment
                </button>
                <button
                    onClick={handleShare}
                    disabled={isSharing}
                    className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg hover:bg-fb-bg transition-colors text-fb-text-secondary font-semibold text-[14px] disabled:opacity-50"
                >
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8m-11-4l4-4m0 0l4 4m-4-4v12" /></svg>
                    Share
                </button>
            </div>

            {/* Comments Section */}
            <div className="bg-white border-t border-fb-divider px-4 py-3">
                {post.topComment && (
                    <div className="flex gap-2 mb-3 animate-fb-fade-in items-start">
                        <Avatar src={post.topComment.commentCreator?.photo} size="sm" className="mt-1 shadow-sm shrink-0" />
                        <div className="flex-1">
                            <div className="bg-fb-bg rounded-2xl px-3 py-2 inline-block max-w-full shadow-sm">
                                <h4 className="text-[13px] font-bold text-fb-text-primary leading-tight hover:underline cursor-pointer">
                                    {post.topComment.commentCreator?.name}
                                </h4>
                                {isEditingComment ? (
                                    <div className="mt-1 space-y-1">
                                        <textarea
                                            className="w-full text-[14px] bg-white border border-fb-divider rounded-lg p-2 focus:ring-1 focus:ring-fb-blue outline-none transition-all"
                                            value={editCommentContent}
                                            onChange={(e) => setEditCommentContent(e.target.value)}
                                        />
                                        <div className="flex gap-2">
                                            <button onClick={handleUpdateComment} className="text-[12px] font-bold text-fb-blue hover:underline">Save</button>
                                            <button onClick={() => setIsEditingComment(false)} className="text-[12px] font-bold text-fb-text-secondary hover:underline">Cancel</button>
                                        </div>
                                    </div>
                                ) : (
                                    <p className="text-[14px] text-fb-text-primary leading-tight mt-0.5">{post.topComment.content}</p>
                                )}
                            </div>
                            <div className="flex flex-col gap-1 px-3 mt-1 text-[12px] font-bold text-fb-text-secondary">
                                <div className="flex items-center gap-3">
                                    <button onClick={() => handleLikeComment(post.topComment._id)} className={`${post.topComment.likes?.includes(userId) ? 'text-fb-blue' : ''} hover:underline`}>Like</button>
                                    <button onClick={() => {
                                        if (showTopCommentReplies) {
                                            commentRepliesRef.current?.openAndFocus();
                                        } else {
                                            setShowTopCommentReplies(true);
                                        }
                                    }} className="hover:underline">Reply</button>
                                    <span className="font-normal">{new Date(post.topComment.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                    {post.topComment.commentCreator?._id === userId && (
                                        <div className="flex gap-3">
                                            <button onClick={() => { setIsEditingComment(true); setEditCommentContent(post.topComment.content); }} className="hover:underline">Edit</button>
                                            <button onClick={handleDeleteComment} className="hover:underline text-danger">Delete</button>
                                        </div>
                                    )}
                                </div>

                                {showTopCommentReplies && (
                                    <div className="mt-2 animate-fb-fade-in">
                                        <CommentReplies
                                            ref={commentRepliesRef}
                                            postId={post._id}
                                            commentId={post.topComment._id}
                                            userToken={userToken}
                                            autoOpen={true}
                                        />
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                <div className="flex gap-2 mt-2 items-center">
                    <Avatar src={userData?.photo} size="sm" className="shadow-sm border border-fb-divider shrink-0" />
                    <div className="flex-1 relative group/input">
                        <input
                            id={`comment-input-${post._id}`}
                            className="w-full bg-fb-bg rounded-full py-2 pl-4 pr-12 text-[14px] outline-none placeholder-fb-text-secondary border-none focus:ring-1 focus:ring-fb-divider transition-all"
                            placeholder="Write a comment..."
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleCreateComment()}
                            disabled={isCommenting}
                        />
                        <button
                            onClick={handleCreateComment}
                            disabled={isCommenting || !commentText.trim()}
                            className={`absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full transition-all ${commentText.trim() ? 'text-fb-blue hover:bg-fb-blue/10' : 'text-gray-300 opacity-0 group-focus-within/input:opacity-100'}`}
                        >
                            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"></path></svg>
                        </button>
                        {isCommenting && <div className="absolute right-10 top-2.5 w-4 h-4 border-2 border-fb-blue border-t-transparent rounded-full animate-spin"></div>}
                    </div>
                </div>

                <div className="mt-4 pb-1">
                    <Link
                        to={"/posts/" + post._id}
                        className="text-fb-text-secondary font-semibold text-[14px] hover:underline"
                    >
                        View more comments
                    </Link>
                </div>
            </div>
        </article>
    );
}
