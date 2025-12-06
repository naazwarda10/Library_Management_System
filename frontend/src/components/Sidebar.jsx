import React from 'react'
import { NavLink } from 'react-router-dom'

const items = [
  {to:'/dashboard', label:'Dashboard'},
  {to:'/books', label:'Books'},
  {to:'/issues', label:'Issues'},
  {to:'/users', label:'User Management'},
  {to:'/reports', label:'Reports'},
]

export default function Sidebar(){
  return (
    <aside className="w-56 p-6 border-r hidden md:block">
      <nav className="flex flex-col gap-3">
        {items.map(i => (
          <NavLink
            key={i.to}
            to={i.to}
            className={({isActive}) => `px-3 py-2 rounded ${isActive ? 'bg-indigo-600 text-white' : 'text-indigo-700 hover:bg-indigo-50'}`}>
            {i.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
