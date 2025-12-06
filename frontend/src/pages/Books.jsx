import React, {useEffect, useState} from 'react'
import axios from '../api/axios'
import Modal from '../components/Modal.jsx'
import Card from '../components/Card.jsx'

function BookForm({initial, onSave, onCancel}){
  const [form, setForm] = useState(initial || {title:'', author:'', isbn:'', copies:1, available:1, genre:''})
  useEffect(()=>setForm(initial || {title:'', author:'', isbn:'', copies:1, available:1, genre:''}),[initial])
  const submit = (e) => { e.preventDefault(); onSave(form) }
  return (
    <form onSubmit={submit} className="space-y-3">
      <input className="w-full border px-3 py-2" placeholder="Title" value={form.title} onChange={e=>setForm({...form, title:e.target.value})}/>
      <input className="w-full border px-3 py-2" placeholder="Author" value={form.author} onChange={e=>setForm({...form, author:e.target.value})}/>
      <input className="w-full border px-3 py-2" placeholder="ISBN" value={form.isbn} onChange={e=>setForm({...form, isbn:e.target.value})}/>
      <input type="number" className="w-full border px-3 py-2" placeholder="Copies" value={form.copies} onChange={e=>setForm({...form, copies: Number(e.target.value)})}/>
      <input className="w-full border px-3 py-2" placeholder="Genre" value={form.genre} onChange={e=>setForm({...form, genre:e.target.value})}/>
      <div className="flex gap-2 justify-end">
        <button type="button" onClick={onCancel} className="px-3 py-2 border rounded">Cancel</button>
        <button type="submit" className="px-3 py-2 bg-indigo-600 text-white rounded">Save</button>
      </div>
    </form>
  )
}

export default function Books(){
  const [books,setBooks] = useState([])
  const [q,setQ] = useState('')
  const [open,setOpen] = useState(false)
  const [edit,setEdit] = useState(null)

  useEffect(()=> { load() }, [])

  async function load(){
    try {
      const r = await axios.get('/books?page=1&limit=200')
      setBooks(r.data.data || r.data)
    } catch(e){}
  }

  async function saveBook(data){
    try {
      if(edit){
        await axios.put(`/books/${edit._id}`, data)
      } else {
        await axios.post('/books', data)
      }
      setOpen(false); setEdit(null); load()
    } catch(e){
      alert('Save failed')
    }
  }

  async function del(id){
    if(!confirm('Delete book?')) return
    await axios.delete(`/books/${id}`)
    load()
  }

  const filtered = books.filter(b => !q || `${b.title} ${b.author} ${b.isbn}`.toLowerCase().includes(q.toLowerCase()))

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Books</h1>

      <Card>
        <div className="flex items-center gap-3 mb-4">
          <input placeholder="Search" value={q} onChange={e=>setQ(e.target.value)} className="border px-3 py-2 flex-1"/>
          <button onClick={()=>setOpen(true)} className="px-3 py-2 bg-indigo-600 text-white rounded">Add Book</button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-sm text-gray-600">
                <th>Title</th><th>Author</th><th>ISBN</th><th>Copies</th><th>Available</th><th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(b=>(
                <tr key={b._id} className="border-t">
                  <td className="py-2">{b.title}</td>
                  <td>{b.author}</td>
                  <td>{b.isbn}</td>
                  <td>{b.copies}</td>
                  <td>{b.available}</td>
                  <td className="py-2">
                    <button onClick={()=>{ setEdit(b); setOpen(true) }} className="mr-2 text-sm px-2 py-1 border rounded">Edit</button>
                    <button onClick={()=>del(b._id)} className="text-sm px-2 py-1 border rounded text-red-600">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={open} onClose={()=>{ setOpen(false); setEdit(null) }} title={edit ? 'Edit Book' : 'Add Book'}>
        <BookForm initial={edit} onSave={saveBook} onCancel={() => { setOpen(false); setEdit(null) }} />
      </Modal>
    </div>
  )
}
