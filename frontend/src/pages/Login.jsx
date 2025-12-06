import React, {useState} from 'react'
import axios from '../api/axios'
import useAuth from '../hooks/useAuth'
import { useNavigate } from 'react-router-dom'

export default function Login(){
  const [email,setEmail] = useState('')
  const [password,setPassword] = useState('')
  const [err,setErr] = useState(null)
  const { login } = useAuth()
  const nav = useNavigate()

  const onSubmit = async (e) => {
    e.preventDefault()
    setErr(null)
    try {
      const r = await axios.post('/auth/login', { email, password })
      login(r.data.user, r.data.token)
      nav('/dashboard')
    } catch (e) {
      setErr(e?.response?.data?.msg || 'Login failed')
    }
  }

  return (
    <div className="max-w-md mx-auto mt-12 app-card">
      <h2 className="text-2xl font-bold mb-4">Login</h2>
      {err && <div className="text-red-600 mb-2">{err}</div>}
      <form onSubmit={onSubmit} className="space-y-3">
        <div>
          <label className="block text-sm">Email</label>
          <input value={email} onChange={e=>setEmail(e.target.value)} className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm">Password</label>
          <input type="password" value={password} onChange={e=>setPassword(e.target.value)} className="w-full border rounded px-3 py-2" />
        </div>
        <div className="flex items-center justify-between">
          <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded">Login</button>
          <a href="/register" className="text-sm text-indigo-600">Register</a>
        </div>
      </form>
    </div>
  )
}
