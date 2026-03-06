import { Children, useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import { HeroUIProvider, ToastProvider } from "@heroui/react";
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import Feed from './pages/Feed';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import Profile from './pages/Profile';
import PostDetails from './pages/PostDetails'
import NotFound from './pages/NotFound';
import MainLayout from './Layouts/MainLayout';
import AuthLayout from './Layouts/AuthLayout';
import AuthContextProvider from './context/authcontext';
import ProtectedRoute from './protectedRoutes/protectedRoute';
import ProtectedAuthRoute from './protectedRoutes/protectedAuthRoute';
const router = createBrowserRouter([
  {
    path: '', element: <MainLayout />, children: [
      { index: true, element: <ProtectedRoute><Feed /></ProtectedRoute> },
      { path: 'profile', element: <ProtectedRoute><Profile /></ProtectedRoute> },
      { path: 'posts/:postId', element: <ProtectedRoute><PostDetails /></ProtectedRoute> },
      { path: '*', element: <NotFound /> },
    ]
  },
  {
    path: '', element: <AuthLayout />, children: [
      { path: 'signin', element: <ProtectedAuthRoute><SignIn /></ProtectedAuthRoute> },
      { path: 'signup', element: <ProtectedAuthRoute><SignUp /></ProtectedAuthRoute> },
    ]
  }
])
function App() {


  return (
    <>
      <AuthContextProvider>
        <HeroUIProvider>
          <ToastProvider />
          <RouterProvider router={router} />
        </HeroUIProvider >
      </AuthContextProvider>

    </>
  )
}

export default App
