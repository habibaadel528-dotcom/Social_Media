import React from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@heroui/react'

export default function NotFound() {
  return (
    <div className='flex flex-col items-center justify-center min-h-[calc(100vh-120px)] p-6 text-center font-inter animate-fb-fade-in'>
      <div className="mb-8 relative">
        <div className="absolute inset-0 bg-fb-blue/5 rounded-full blur-3xl"></div>
        <svg className="w-32 h-32 text-fb-text-secondary mx-auto opacity-30 relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9.172 9.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <h1 className='text-3xl font-black text-fb-text-primary mb-4 tracking-tight'>This Page Isn't Available</h1>
      <p className='text-fb-text-secondary max-w-md mb-8 text-[17px] leading-relaxed'>
        The link you followed may be broken, or the page may have been removed. We're sorry for the inconvenience.
      </p>
      <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
        <Button
          as={Link}
          to="/"
          className="bg-fb-blue text-white font-bold px-10 h-[48px] rounded-xl shadow-fb hover:bg-fb-blue-hover transition-all transform hover:scale-105"
          size="lg"
        >
          Go to News Feed
        </Button>
        <Button
          variant="light"
          className="text-fb-blue font-bold px-10 h-[48px] rounded-xl hover:bg-fb-bg transition-all"
          size="lg"
          onClick={() => window.history.back()}
        >
          Go Back
        </Button>
      </div>
      <Link to="/" className="mt-10 text-fb-text-secondary font-semibold hover:text-fb-blue hover:underline transition-colors">
        Visit Help Center
      </Link>
    </div>
  )
}
