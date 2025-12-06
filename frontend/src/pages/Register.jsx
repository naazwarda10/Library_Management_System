import React, {useState} from 'react'
import axios from '../api/axios'
import { useNavigate } from 'react-router-dom'

export default function Register(){
  const [name,setName] = useState('')
  const [email,setEmail] = useState('')
  const [password,setPassword] = useState('')
  const [err,setErr] = useState(null)
  const nav = useNavigate()

  const onSubmit = async (e) => {
    e.preventDefault()
    setErr(null)
    try {
      await axios.post('/auth/register', { name, email, password })
      nav('/login')
    } catch (e) {
      setErr(e?.response?.data?.msg || 'Register failed')
    }
  }

  return (
    <div className="max-w-md mx-auto mt-12 app-card">
      <h2 className="text-2xl font-bold mb-4">Register</h2>
      {err && <div className="text-red-600 mb-2">{err}</div>}
      <form onSubmit={onSubmit} className="space-y-3">
        <input placeholder="Name" value={name} onChange={e=>setName(e.target.value)} className="w-full border rounded px-3 py-2" />
        <input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} className="w-full border rounded px-3 py-2" />
        <input placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} className="w-full border rounded px-3 py-2" />
        <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded">Register</button>
      </form>
    </div>
  )
}
