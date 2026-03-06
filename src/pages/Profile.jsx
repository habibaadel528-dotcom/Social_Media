import React, { useContext, useEffect, useState, useRef } from 'react'
import { AuthContext } from '../context/authcontext'
import { Link } from 'react-router-dom'
import { apiServices } from '../Services/api'
import Post from '../components/Post'
import { Input, Button, Alert, addToast, Spinner } from "@heroui/react";
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { regex } from '../Validation/regex';
import * as zod from "zod";
import Swal from 'sweetalert2';

export default function Profile() {
  const { userToken, userId, userData, saveUserData } = useContext(AuthContext)
  const [posts, setPosts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [showPasswordForm, setShowPasswordForm] = useState(false)
  const [passwordLoading, setPasswordLoading] = useState(false)
  const [passwordError, setPasswordError] = useState("")
  const [deletingShareId, setDeletingShareId] = useState(null)
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef(null)

  const avatarSrc = userData?.photo || `https://ui-avatars.com/api/?name=${userData?.name || 'User'}&background=1877F2&color=fff`;

  const schema = zod.object({
    password: zod.string().nonempty("Current password is required"),
    newPassword: zod.string()
      .nonempty("New password is required")
      .regex(regex.password, "Password must contain uppercase, lowercase, number and special character"),
    rePassword: zod.string().nonempty("Confirm Password is required"),
  }).refine((data) => data.newPassword === data.rePassword, {
    message: "Passwords must match",
    path: ["rePassword"],
  });

  const { handleSubmit, register, formState: { errors }, reset } = useForm({
    resolver: zodResolver(schema)
  })

  async function handlePasswordChange(data) {
    try {
      setPasswordLoading(true)
      setPasswordError("")
      const { rePassword, ...apiData } = data;
      await apiServices.changePassword(apiData, userToken)
      Swal.fire({
        title: 'Success!',
        text: 'Password updated successfully.',
        icon: 'success',
        timer: 2000,
        showConfirmButton: false
      })
      setShowPasswordForm(false)
      reset()
    } catch (error) {
      setPasswordError(error.response?.data?.error || "Failed to update password")
    } finally {
      setPasswordLoading(false)
    }
  }

  async function handlePhotoUpload(e) {
    const file = e.target.files?.[0]
    if (!file) return

    const formData = new FormData()
    formData.append('photo', file)

    try {
      setIsUploading(true)
      const response = await apiServices.uploadProfilePhoto(formData, userToken)
      if (response.message === "success") {
        Swal.fire({
          title: 'Success!',
          text: 'Profile photo updated.',
          icon: 'success',
          timer: 2000,
          showConfirmButton: false
        })
        // Update local session data
        const updatedUser = { ...userData, photo: response.user.photo }
        saveUserData(userToken, userId, updatedUser)
      }
    } catch (error) {
      console.error(error)
      Swal.fire('Error', 'Failed to upload photo', 'error');
    } finally {
      setIsUploading(false)
    }
  }

  async function getMyPosts(isSilent = false) {
    if (!userId || !userToken) return
    try {
      if (!isSilent) setIsLoading(true)
      
      const response = await apiServices.getPosts(userToken)
      const allPosts = response?.data?.posts || response?.posts || response?.data || []

      const normalizedPosts = allPosts.map((item) => {
        if (item.isShare && item.sharedPost) {
          return { ...item.sharedPost, _shareId: item._id, _isShared: true, _shareCreator: item.user }
        }
        return { ...item, _isShared: false }
      }).filter(post => {
        
        const isCreatedByMe = post.user?._id === userId || post.user === userId;
        const isSharedByMe = post._isShared && (post._shareCreator?._id === userId || post._shareCreator === userId);
        return isCreatedByMe || isSharedByMe;
      })

      setPosts(normalizedPosts)
    } catch (error) {
      console.error(error)
    } finally {
      if (!isSilent) setIsLoading(false)
    }
  }

  const handleSilentUpdate = () => getMyPosts(true);

  useEffect(() => {
    getMyPosts()
  }, [userId, userToken])

  return (
    <div className="max-w-[720px] mx-auto pb-12 font-inter animate-fb-fade-in px-4">
     
      <div className="bg-white rounded-2xl shadow-fb overflow-hidden mb-6 border border-fb-divider">
        <div className="h-48 bg-gradient-to-br from-fb-blue via-blue-400 to-indigo-500 relative">
          <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
        </div>

        <div className="px-6 pb-6 flex flex-col items-center -mt-20 relative">
          <div className="relative group">
            <div className="w-40 h-40 rounded-full border-8 border-white bg-white overflow-hidden shadow-xl relative">
              {isUploading && (
                <div className="absolute inset-0 z-10 bg-black/40 flex items-center justify-center backdrop-blur-sm">
                  <Spinner size="lg" color="white" />
                </div>
              )}
              <img src={avatarSrc} className="w-full h-full object-cover" alt="Profile" />
            </div>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="absolute bottom-2 right-2 p-3 bg-white rounded-full shadow-lg hover:bg-gray-50 transition-all border border-gray-100 transform hover:scale-110 z-20"
              title="Update Photo"
            >
              <svg className="w-5 h-5 text-fb-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            </button>
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handlePhotoUpload} />
          </div>

          <div className="text-center mt-4">
            <h1 className="text-3xl font-black text-fb-text-primary tracking-tight">{userData?.name}</h1>
            <p className="text-fb-text-secondary font-medium mt-1">{userData?.email}</p>
          </div>

          <div className="flex gap-3 mt-6">
            <Button
              onClick={() => setShowPasswordForm(!showPasswordForm)}
              variant={showPasswordForm ? "flat" : "bordered"}
              color={showPasswordForm ? "danger" : "primary"}
              className="font-bold rounded-xl px-6"
            >
              {showPasswordForm ? "Cancel" : "Change Password"}
            </Button>
            <Button variant="flat" className="bg-gray-100 font-bold rounded-xl px-6">Edit Profile</Button>
          </div>

          {showPasswordForm && (
            <div className="w-full max-w-md mt-6 animate-fb-fade-in">
              <form onSubmit={handleSubmit(handlePasswordChange)} className="flex flex-col gap-4 bg-fb-bg p-6 rounded-2xl border border-fb-divider">
                <h3 className="font-bold text-lg text-fb-text-primary mb-1 text-center">Update Security</h3>
                <Input {...register("password")} placeholder="Current Password" type="password" isInvalid={!!errors.password} errorMessage={errors.password?.message} />
                <Input {...register("newPassword")} placeholder="New Password" type="password" isInvalid={!!errors.newPassword} errorMessage={errors.newPassword?.message} />
                <Input {...register("rePassword")} placeholder="Confirm New Password" type="password" isInvalid={!!errors.rePassword} errorMessage={errors.rePassword?.message} />
                {passwordError && <Alert color="danger" variant="flat" title={passwordError} className="rounded-xl" />}
                <Button type="submit" color="primary" className="font-bold h-12 rounded-xl" isLoading={passwordLoading}>Save New Password</Button>
              </form>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <h2 className="text-2xl font-black text-fb-text-primary">My Activity</h2>
          <div className="text-sm font-bold text-fb-text-secondary">
            {posts.length} {posts.length === 1 ? 'Post' : 'Posts'}
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20"><Spinner size="lg" color="primary" label="Fetching your posts..." /></div>
        ) : posts.length > 0 ? (
          posts.map((post) => (
            <div key={post._id} className="relative animate-fb-fade-in">
              {post._isShared && (
                <div className="flex items-center gap-2 px-4 py-2 border-b border-fb-divider bg-sky-50 text-[11px] font-bold text-fb-blue rounded-t-2xl mx-auto max-w-[680px]">
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 100-5.368 3 3 0 000 5.368zm0 9.368a3 3 0 100 5.368 3 3 0 000-5.368z" /></svg>
                  YOU SHARED THIS POST
                </div>
              )}
              <Post post={post} onPostUpdate={handleSilentUpdate} onPostDelete={handleSilentUpdate} />
            </div>
          ))
        ) : (
          <div className="text-center py-20 bg-white rounded-2xl border border-fb-divider shadow-fb flex flex-col items-center gap-4">
            <div className="bg-fb-bg p-6 rounded-full text-fb-text-secondary/20">
              <svg className="w-16 h-16" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 14H7v-2h5v2zm3-4H7v-2h8v2zm0-4H7V6h8v2z" /></svg>
            </div>
            <p className="text-fb-text-secondary font-bold text-xl">No posts yet</p>
            <p className="text-fb-text-secondary/70 max-w-[300px] text-sm leading-relaxed">Posts you create or share will appear here for you to manage.</p>
            <Button as={Link} to="/" color="primary" className="font-bold rounded-xl px-8 mt-2 shadow-lg shadow-fb-blue/20">Return to Feed</Button>
          </div>
        )}
      </div>
    </div>
  )
}
