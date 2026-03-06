import React, { useContext } from 'react'
import Navbar from '../components/Navbar'
import { Outlet } from 'react-router-dom'
import { AuthContext } from '../context/authcontext'

export default function MainLayout() {
  const { userData } = useContext(AuthContext)

  const avatarSrc = userData?.photo || `https://ui-avatars.com/api/?name=${userData?.name || 'User'}&background=1877F2&color=fff`;

  return (
    <div className="min-h-screen bg-fb-bg flex flex-col font-inter">
      <Navbar />

      <div className="flex justify-center max-w-[1440px] mx-auto w-full pt-[56px] relative px-0 md:px-4">
        
        <main className="max-w-[720px] w-full mx-auto px-4 pt-6 pb-20">
          <div className="animate-fb-fade-in">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
