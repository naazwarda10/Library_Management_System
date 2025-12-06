import React from 'react'

export default function Card({title, children}) {
  return (
    <div className="bg-white/90 shadow-md rounded-lg p-6 mb-6">
      {title && <h3 className="text-xl font-semibold mb-4">{title}</h3>}
      {children}
    </div>
  )
}
