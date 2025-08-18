import React, { useEffect, useState } from 'react'
import { apiFetch } from '../lib/auth'

export function UserPage(){
  const [activities, setActivities] = useState<any[]>([])
  useEffect(()=>{ load() }, [])
  async function load(){
    const res = await apiFetch('/api/reports/user/me')
    if(res.ok) setActivities(await res.json())
  }
  return (
    <div>
      <h2>Minhas Atividades</h2>
      <table>
        <thead><tr><th>id</th><th>data</th><th>ip</th><th>status</th></tr></thead>
        <tbody>
          {activities.map(a=> <tr key={a.id}><td>{a.id}</td><td>{a.timestamp}</td><td>{a.ip}</td><td>{a.status}</td></tr>)}
        </tbody>
      </table>
    </div>
  )
}
