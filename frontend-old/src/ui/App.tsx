import React, { useState, useEffect } from 'react'

export function App(){
  const [token, setToken] = useState<string | null>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [activities, setActivities] = useState<any[]>([])
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(()=>{
    const t = localStorage.getItem('token')
    if(t) setToken(t)
  },[])

  async function login(){
    const res = await fetch('/api/auth/login', {method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify({email, password})})
    const j = await res.json()
    if(j.access_token){
      localStorage.setItem('token', j.access_token)
      setToken(j.access_token)
      const me = await (await fetch('/api/auth/me', {headers:{Authorization:'Bearer '+j.access_token}})).json()
      setIsAdmin(me.role==='ADMIN')
      loadActivities(j.access_token)
    }
  }

  async function loadActivities(tok?:string){
    const t = tok || token
    if(!t) return
    const res = await fetch('/api/reports/user/me', {headers:{Authorization:'Bearer '+t}})
    if(res.ok){
      const j = await res.json()
      setActivities(j)
    }
  }

  async function register(){
    if(!token) return alert('faça login')
    const res = await fetch('/api/registrations', {method:'POST', headers:{'content-type':'application/json', Authorization:'Bearer '+token}, body:JSON.stringify({})})
    const j = await res.json()
    if(res.status===201) alert('registro criado: '+j.txHash)
    else alert(j.message)
    loadActivities()
  }

  async function revoke(id:string){
    const t = token
    if(!t) return
    const reason = prompt('Justificativa')
    if(!reason) return
    await fetch('/api/registrations/'+id+'/revoke', {method:'PATCH', headers:{'content-type':'application/json', Authorization:'Bearer '+t}, body:JSON.stringify({justification:reason})})
    loadActivities()
  }

  if(!token) return (
    <div className="login">
      <h1>Registro de Atividades</h1>
      <input placeholder="email" value={email} onChange={e=>setEmail(e.target.value)} />
      <input placeholder="senha" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
      <button onClick={login}>Entrar</button>
    </div>
  )

  return (
    <div className="app">
      <h1>Dashboard {isAdmin? 'Admin' : 'Usuário'}</h1>
      <button onClick={register}>Registrar Atividade</button>
      <h2>Atividades</h2>
      <table>
        <thead><tr><th>id</th><th>timestamp</th><th>ip</th><th>status</th><th>actions</th></tr></thead>
        <tbody>
          {activities.map(a=> (
            <tr key={a.id}>
              <td>{a.id}</td>
              <td>{a.timestamp}</td>
              <td>{a.ip}</td>
              <td>{a.status}</td>
              <td>{isAdmin && a.status!=='REVOKED' ? <button onClick={()=>revoke(a.id)}>Revogar</button> : null}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
