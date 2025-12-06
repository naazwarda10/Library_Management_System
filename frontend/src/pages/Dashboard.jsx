import React, {useEffect, useState} from 'react'
import axios from '../api/axios'
import Card from '../components/Card.jsx'

export default function Dashboard(){
  const [stats,setStats] = useState({books:0,users:0,issues:0,overdue:0})

  useEffect(()=>{
    async function load(){
      try {
        const books = await axios.get('/books')
        const users = await axios.get('/users')
        const issues = await axios.get('/issues')
        const overdue = await axios.get('/reports/overdue')
        setStats({books: books.data.meta?.total || books.data.length, users: users.data.meta?.total || users.data.length, issues: issues.data.meta?.total || issues.data.length, overdue: overdue.data.meta?.total || 0})
      } catch (e){
        // ignore
      }
    }
    load()
  },[])

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card title="Books"><div className="text-3xl font-semibold">{stats.books}</div></Card>
        <Card title="Users"><div className="text-3xl font-semibold">{stats.users}</div></Card>
        <Card title="Issues"><div className="text-3xl font-semibold">{stats.issues}</div></Card>
        <Card title="Overdue"><div className="text-3xl font-semibold">{stats.overdue}</div></Card>
      </div>

      <Card title="Quick actions">
        <div className="flex gap-3">
          <a href="/books" className="px-3 py-2 bg-indigo-600 text-white rounded">Manage Books</a>
          <a href="/issues" className="px-3 py-2 bg-indigo-600 text-white rounded">Manage Issues</a>
          <a href="/users" className="px-3 py-2 bg-indigo-600 text-white rounded">User Management</a>
          <a href="/reports" className="px-3 py-2 border rounded">Reports</a>
        </div>
      </Card>
    </div>
  )
}
