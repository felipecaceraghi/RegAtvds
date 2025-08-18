import React, { useEffect, useState } from 'react'
import { apiFetch } from '../lib/auth'

export function AdminPage(){
  const [activities, setActivities] = useState<any[]>([])
  useEffect(()=>{ load() }, [])
  async function load(){
    const res = await apiFetch('/api/registrations')
    if(res.ok) setActivities(await res.json())
  }
  async function revoke(id:string){
    const reason = prompt('Justificativa')
    if(!reason) return
    await apiFetch('/api/registrations/'+id+'/revoke', {method:'PATCH', headers:{'content-type':'application/json'}, body:JSON.stringify({justification:reason})})
    load()
  }
  return (
    <div>
      <h2>Admin - Atividades</h2>
      <table>
        <thead><tr><th>id</th><th>data</th><th>ip</th><th>status</th><th>actions</th></tr></thead>
        <tbody>
          {activities.map(a=> <tr key={a.id}><td>{a.id}</td><td>{a.timestamp}</td><td>{a.ip}</td><td>{a.status}</td><td>{a.status!=='REVOKED' ? <button onClick={()=>revoke(a.id)}>Revogar</button> : null}</td></tr>)}
        </tbody>
      </table>
    </div>
  )
}
