import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Login } from './ui/Login'
import { UserPage } from './ui/UserPage'
import { AdminPage } from './ui/AdminPage'
import { getToken } from './lib/auth'
import './styles.css'

function AppRouter(){
	const token = getToken()
	if(!token) return <Login onLogin={()=> location.reload()} />
	return (
		<BrowserRouter>
			<Routes>
				<Route path="/" element={<UserPage/>} />
				<Route path="/admin" element={<AdminPage/>} />
				<Route path="*" element={<Navigate to="/" />} />
			</Routes>
		</BrowserRouter>
	)
}

createRoot(document.getElementById('root')!).render(<AppRouter />)
