import React, {useEffect, useState} from 'react'
import axios from '../api/axios'
import Card from '../components/Card.jsx'

export default function Issues(){
  const [books,setBooks] = useState([])
  const [issues,setIssues] = useState([])
  const [bookId,setBookId] = useState('')
  const [days,setDays] = useState(14)

  useEffect(()=>{ loadBooks(); loadIssues() },[])

  async function loadBooks(){ try{ const r = await axios.get('/books?page=1&limit=200'); setBooks(r.data.data || r.data) }catch(e){} }
  async function loadIssues(){ try{ const r = await axios.get('/issues'); setIssues(r.data.data || r.data) }catch(e){} }

  async function requestIssue(ev){
    ev.preventDefault()
    try {
      await axios.post('/issues/request', { bookId, days })
      setBookId(''); setDays(14); loadBooks(); loadIssues()
    } catch (e){ alert(e?.response?.data?.msg || 'Failed') }
  }

  async function doReturn(id){
    try { await axios.post(`/issues/return/${id}`); loadIssues(); loadBooks() } catch(e) { alert('Return failed') }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Issues</h1>

      <Card title="Request issue">
        <form onSubmit={requestIssue} className="flex gap-3 items-end">
          <div className="flex-1">
            <label className="block text-sm">Book</label>
            <select value={bookId} onChange={e=>setBookId(e.target.value)} className="w-full border px-3 py-2">
              <option value="">Select a book</option>
              {books.map(b => <option key={b._id} value={b._id}>{b.title} — {b.author} ({b.available || 0} available)</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm">Days</label>
            <input type="number" value={days} onChange={e=>setDays(e.target.value)} className="w-24 border px-3 py-2"/>
          </div>

          <div>
            <button type="submit" className="px-3 py-2 bg-indigo-600 text-white rounded">Request</button>
          </div>
        </form>
      </Card>

      <Card title="All issues">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="text-sm text-gray-600">
              <tr><th>Book</th><th>User</th><th>Issued</th><th>Due</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {issues.map(i => (
                <tr key={i._id} className="border-t">
                  <td className="py-2">{i.book?.title}</td>
                  <td>{i.user?.name}</td>
                  <td>{new Date(i.issuedAt).toLocaleDateString()}</td>
                  <td>{new Date(i.dueDate).toLocaleDateString()}</td>
                  <td>{i.status}</td>
                  <td>
                    {i.status !== 'returned' && <button onClick={()=>doReturn(i._id)} className="px-2 py-1 border rounded">Return</button>}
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
