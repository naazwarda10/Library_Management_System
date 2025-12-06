import React, {useEffect, useState} from 'react';
import api from '../api/axios';

export default function IssueList(){
  const [issues,setIssues]=useState([]);
  useEffect(()=>{ load(); },[]);
  const load = async ()=>{ const res = await api.get('/issues'); setIssues(res.data); }
  const returnBook = async (id)=>{ await api.post(`/issues/return/${id}`); load(); }
  return (
    <div className="p-6">
      <h2 className="text-xl mb-4">Active Issues</h2>
      <table className="w-full border">
        <thead><tr><th>User</th><th>Book</th><th>Due</th><th>Action</th></tr></thead>
        <tbody>
          {issues.map(i=> (
            <tr key={i._id} className="border-t">
              <td className="p-2">{i.user?.name}</td>
              <td>{i.book?.title}</td>
              <td>{new Date(i.dueDate).toLocaleDateString()}</td>
              <td>{!i.returnedAt && <button onClick={()=>returnBook(i._id)} className="px-2 py-1 border">Return</button>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
