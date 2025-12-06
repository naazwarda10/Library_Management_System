import React, {useEffect, useState} from 'react'
import axios from '../api/axios'
import Card from '../components/Card.jsx'

export default function Reports(){
  const [active,setActive] = useState([])
  const [overdue,setOverdue] = useState([])

  useEffect(()=>{ load() },[])

  async function load(){
    try {
      const a = await axios.get('/reports/active-issues')
      const o = await axios.get('/reports/overdue')
      setActive(a.data.data || a.data)
      setOverdue(o.data.data || o.data)
    } catch(e){}
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Reports</h1>

      <Card title="Active issues">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr><th>Book</th><th>User</th><th>Due</th></tr></thead>
            <tbody>
              {active.map(i => <tr key={i._id} className="border-t"><td>{i.book?.title}</td><td>{i.user?.name}</td><td>{new Date(i.dueDate).toLocaleDateString()}</td></tr>)}
            </tbody>
          </table>
        </div>
      </Card>

      <Card title="Overdue">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr><th>Book</th><th>User</th><th>Due</th><th>Fine</th></tr></thead>
            <tbody>
              {overdue.map(i => <tr key={i._id} className="border-t"><td>{i.book?.title}</td><td>{i.user?.name}</td><td>{new Date(i.dueDate).toLocaleDateString()}</td><td>{i.fine}</td></tr>)}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
