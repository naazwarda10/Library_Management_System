import React, {useEffect, useState} from 'react'
import axios from '../api/axios'
import Card from '../components/Card.jsx'

export default function Users(){
  const [users,setUsers] = useState([])

  useEffect(()=>load(),[])

  async function load(){
    try {
      const r = await axios.get('/users')
      setUsers(r.data.data || r.data)
    } catch(e){}
  }

  async function changeRole(id, role){
    try {
      await axios.put(`/users/${id}/role`, { role })
      load()
    } catch(e){ alert('Failed') }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Users</h1>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="text-sm text-gray-600">
              <tr><th>Name</th><th>Email</th><th>Role</th><th></th></tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id} className="border-t">
                  <td className="py-2">{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.role}</td>
                  <td>
                    <select defaultValue={u.role} onChange={e=>changeRole(u._id, e.target.value)} className="border px-2 py-1">
                      <option value="user">user</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
