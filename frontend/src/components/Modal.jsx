import React from 'react'

export default function Modal({open,onClose,title,children}){
  if(!open) return null
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-lg p-6 w-full max-w-xl">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-lg font-semibold">{title}</h4>
          <button onClick={onClose} className="text-gray-600">Close</button>
        </div>
        {children}
      </div>
    </div>
  )
}
