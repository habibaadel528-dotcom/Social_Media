import React, { useContext, useEffect, useState } from 'react'
import { AuthContext } from '../context/authcontext'
import { apiServices } from '../Services/api'
import Post from '../components/Post'
import CreatePost from '../components/CreatePost'
import { Spinner } from "@heroui/react"

export default function Feed() {
  const { userToken } = useContext(AuthContext)
  const [posts, setPosts] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  async function getPosts(isSilent = false) {
  try {
    if (!isSilent) setIsLoading(true)

    const response = await apiServices.getPosts(userToken)

    setPosts(response.data.posts || [])

  } catch (error) {
    console.error("Error fetching posts:", error.response?.data || error.message)
  } finally {
    if (!isSilent) setIsLoading(false)
  }
}

  const handlePostCreated = () => {
    getPosts();
  }

  const handlePostUpdate = () => {
    getPosts(true); 
  }

  useEffect(() => {
    if (userToken) {
      getPosts()
    }
  }, [userToken])

  return (
    <div className="max-w-[680px] mx-auto py-6 sm:py-8 flex flex-col gap-6">
      <CreatePost userToken={userToken} onPostCreated={handlePostCreated} />

      <div className="flex flex-col gap-6">
        {isLoading ? (
          <div className="flex justify-center py-20">
            <Spinner size="lg" color="primary" label="Loading your feed..." />
          </div>
        ) : posts.length > 0 ? (
          posts.map((post) => (
            <Post
              key={post._id}
              post={post}
              onPostUpdate={handlePostUpdate}
              onPostDelete={handlePostUpdate}
            />
          ))
        ) : (
          <div className="bg-white rounded-xl shadow-fb p-8 text-center py-20 animate-fb-fade-in">
            <p className="text-fb-text-secondary font-bold text-lg">No posts yet. Be the first to share something!</p>
          </div>
        )}
      </div>
    </div>
  )
}
