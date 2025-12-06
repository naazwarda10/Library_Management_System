import React from 'react'
import useAuth from '../hooks/useAuth'

export default function Navbar(){
  const { user, logout } = useAuth()

  return (
    <header className="flex items-center justify-between px-8 py-4 border-b bg-white/40">
      <div className="text-3xl font-bold">Library Dashboard</div>
      <div className="flex items-center gap-4">
        {user ? (
          <>
            <div className="text-sm"> {user.name} <span className="text-xs text-gray-600">({user.role})</span></div>
            <button onClick={logout} className="px-3 py-1 border rounded">Logout</button>
          </>
        ) : (
          <a href="/login" className="px-3 py-1 border rounded">Login</a>
        )}
      </div>
    </header>
  )
}
