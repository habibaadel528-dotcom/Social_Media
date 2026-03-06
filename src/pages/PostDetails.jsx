import React, { useContext, useEffect, useState, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { AuthContext } from '../context/authcontext'
import Post from '../components/Post'
import { apiServices } from '../Services/api'
import CommentReplies from '../components/CommentReplies'
import { Spinner, Avatar, Button } from '@heroui/react'
import Swal from 'sweetalert2';

export default function PostDetails() {
  const { userToken, userId } = useContext(AuthContext)
  let { postId } = useParams()
  const [post, setPost] = useState(null)
  const [comments, setComments] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  async function getPostDetails() {
    try {
      const response = await apiServices.getPostDetails(postId, userToken)
      setPost(response.data.post)
    } catch (error) {
      console.error(error.response?.data)
    }
  }

  async function getComments() {
    try {
      const response = await apiServices.getPostComments(postId, userToken)
      setComments(response.data.comments)
    } catch (error) {
      console.error(error.response?.data)
    }
  }

  async function loadData(isSilent = false) {
    if (!userToken || !postId) return
    if (!isSilent) setIsLoading(true)
    await Promise.all([getPostDetails(), getComments()])
    if (!isSilent) setIsLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [postId, userToken])

  const [likingComments, setLikingComments] = useState(new Set())

  async function handleLikeComment(commentId) {
    if (likingComments.has(commentId)) return
    setLikingComments(prev => new Set(prev).add(commentId))

    
    const originalComments = [...comments];
    setComments(prev => prev.map(c => {
      if (c._id === commentId) {
        const isLiked = c.likes?.includes(userId);
        const newLikes = isLiked
          ? (c.likes || []).filter(id => id !== userId)
          : [...(c.likes || []), userId];
        return { ...c, likes: newLikes };
      }
      return c;
    }));

    try {
      await apiServices.likeComment(postId, commentId, userToken)
    } catch (error) {
      setComments(originalComments);
      console.error(error.response?.data)
    } finally {
      setLikingComments(prev => {
        const next = new Set(prev)
        next.delete(commentId)
        return next
      })
    }
  }

  const [editingCommentId, setEditingCommentId] = useState(null)
  const [editCommentContent, setEditCommentContent] = useState("")
  const [isUpdatingComment, setIsUpdatingComment] = useState(false)

  async function handleUpdateComment(commentId) {
    if (!editCommentContent.trim()) return
    try {
      setIsUpdatingComment(true)
      await apiServices.updateComment(postId, commentId, editCommentContent, userToken)
      setComments(prev => prev.map(c => c._id === commentId ? { ...c, content: editCommentContent } : c))
      setEditingCommentId(null)
    } catch (error) {
      console.error(error.response?.data)
      alert("Failed to update comment")
    } finally {
      setIsUpdatingComment(false)
    }
  }

  const commentRepliesRefs = useRef({})

  async function handleDeleteComment(commentId) {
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

    try {
      await apiServices.deleteComment(postId, commentId, userToken)
      setComments(prev => prev.filter(c => c._id !== commentId))

      Swal.fire({
        title: 'Deleted!',
        text: 'Your comment has been deleted.',
        icon: 'success',
        timer: 1500,
        showConfirmButton: false
      });
    } catch (error) {
      Swal.fire('Error', 'Failed to delete comment', 'error');
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-64px)]">
        <Spinner size="lg" color="primary" label="Loading post details..." />
      </div>
    )
  }

  return (
    <div className='max-w-[680px] mx-auto py-6 sm:py-10 px-4 font-inter animate-fb-fade-in'>
      <div className="mb-6">
        <Link to="/" className="inline-flex items-center text-fb-blue font-bold hover:underline mb-4 gap-2 transition-all hover:translate-x-1">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          Back to Feed
        </Link>
        {post && <Post post={post} onPostUpdate={() => loadData(true)} />}
      </div>

      <div className="bg-white rounded-xl shadow-fb p-4 sm:p-6 mb-10 border border-fb-divider">
        <h3 className="text-fb-text-primary text-xl font-black mb-6 flex items-center gap-2">
          Comments
          <span className="text-fb-text-secondary font-bold text-base bg-fb-bg px-2.5 py-0.5 rounded-full">({comments.length})</span>
        </h3>

        <div className="space-y-6">
          {comments.length > 0 ? comments.map((comment) => (
            <div key={comment._id} className="flex gap-3 animate-fb-fade-in">
              <Avatar
                src={comment.commentCreator?.photo}
                size="sm"
                className="shrink-0 mt-1 shadow-sm"
              />
              <div className="flex-1">
                <div className="bg-fb-bg rounded-2xl px-4 py-3 inline-block max-w-full shadow-sm">
                  <p className="font-bold text-[13px] text-fb-text-primary leading-tight mb-1 hover:underline cursor-pointer">
                    {comment.commentCreator?.name}
                  </p>
                  {editingCommentId === comment._id ? (
                    <div className="mt-1 space-y-2">
                      <textarea
                        className="w-full text-[14px] bg-white border border-fb-divider rounded-lg p-2 focus:ring-1 focus:ring-fb-blue outline-none transition-all resize-none min-h-[60px]"
                        value={editCommentContent}
                        onChange={(e) => setEditCommentContent(e.target.value)}
                        autoFocus
                      />
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          color="primary"
                          className="font-bold h-7"
                          onClick={() => handleUpdateComment(comment._id)}
                          isLoading={isUpdatingComment}
                        >Save</Button>
                        <Button size="sm" variant="flat" className="font-bold h-7" onClick={() => setEditingCommentId(null)}>Cancel</Button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-[15px] text-fb-text-primary leading-snug">
                      {comment.content}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-4 px-4 mt-1.5 text-fb-text-secondary font-bold text-[12px]">
                  <button
                    onClick={() => handleLikeComment(comment._id)}
                    className={`hover:underline ${comment.likes?.includes(userId) ? 'text-fb-blue' : 'text-fb-text-secondary'}`}
                  >
                    {comment.likes?.includes(userId) ? 'Liked' : 'Like'}
                  </button>
                  <button
                    onClick={() => commentRepliesRefs.current[comment._id]?.openAndFocus()}
                    className="hover:underline"
                  >
                    Reply
                  </button>
                  <span className="font-normal">
                    {new Date(comment.createdAt).toLocaleDateString()}
                  </span>
                  {comment.commentCreator?._id === userId && (
                    <div className="flex gap-3">
                      <button
                        onClick={() => { setEditingCommentId(comment._id); setEditCommentContent(comment.content); }}
                        className="hover:underline"
                      >
                        Edit
                      </button>
                      <button onClick={() => handleDeleteComment(comment._id)} className="hover:underline text-danger">
                        Delete
                      </button>
                    </div>
                  )}
                  {comment.likes?.length > 0 && (
                    <div className="flex items-center gap-1 ml-auto">
                      <div className="bg-fb-blue rounded-full p-1 shadow-sm">
                        <svg width="8" height="8" viewBox="0 0 24 24" fill="white"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" /></svg>
                      </div>
                      <span className="text-fb-text-secondary font-medium tracking-tight">{comment.likes.length}</span>
                    </div>
                  )}
                </div>

                <div className="mt-2 ml-2">
                  <CommentReplies
                    ref={el => commentRepliesRefs.current[comment._id] = el}
                    postId={postId}
                    commentId={comment._id}
                    userToken={userToken}
                  />
                </div>
              </div>
            </div>
          )) : (
            <div className="text-center py-10 bg-fb-bg rounded-xl">
              <p className="text-fb-text-secondary font-bold">No comments yet. Start the conversation!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
