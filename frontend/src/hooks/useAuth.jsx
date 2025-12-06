import { useState, useEffect } from 'react'

export default function useAuth(){
  const [user, setUser] = useState(null)

  useEffect(()=>{
    try {
      const j = localStorage.getItem('user')
      if(j) setUser(JSON.parse(j))
    } catch(e){}
  },[])

  const login = (userObj, token) => {
    localStorage.setItem('user', JSON.stringify(userObj))
    localStorage.setItem('token', token)
    setUser(userObj)
  }

  const logout = () => {
    localStorage.removeItem('user')
    localStorage.removeItem('token')
    setUser(null)
    window.location.href = '/login'
  }

  return { user, login, logout, setUser }
}
