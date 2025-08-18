import React, { useState } from 'react'
import { setToken } from '../lib/auth'

export function Login({onLogin}:{onLogin:()=>void}){
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  async function doLogin(){
    const res = await fetch('/api/auth/login', {method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify({email,password})})
    const j = await res.json()
    if(j.access_token){ setToken(j.access_token); onLogin() }
    else alert('erro')
  }
  return (
    <div className="login">
      <h1>Entrar</h1>
      <input placeholder="email" value={email} onChange={e=>setEmail(e.target.value)} />
      <input placeholder="senha" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
      <button onClick={doLogin}>Entrar</button>
    </div>
  )
}
