import React from 'react'
import { Outlet } from 'react-router-dom'

export default function AuthLayout() {
    return (
        <div>
            <div className='min-h-screen flex items-center justify-center'>
                <Outlet />
            </div>

        </div>
    )
}
