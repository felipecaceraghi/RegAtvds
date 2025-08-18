'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import Login from '../components/Login'

// Dashboard inline para evitar problemas de import
function DashboardComponent() {
  const { user, token, logout } = useAuth()
  const [activities, setActivities] = useState<any[]>([])
  const [auditRequests, setAuditRequests] = useState<any[]>([])
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [showAuditModal, setShowAuditModal] = useState(false)
  const [selectedActivity, setSelectedActivity] = useState<any>(null)
  const [auditReason, setAuditReason] = useState('')
  const [auditMessage, setAuditMessage] = useState('')
  const [auditFiles, setAuditFiles] = useState('')

  useEffect(() => {
    if (user) {
      console.log('User logged in:', user)
      console.log('Token:', token)
      loadActivities()
      loadAuditRequests()
    }
  }, [user])

  async function loadActivities() {
    try {
      console.log('Loading activities with token:', token)
      const res = await fetch('/api/registrations', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      console.log('Response status:', res.status)
      if (res.ok) {
        const data = await res.json()
        console.log('Activities loaded:', data)
        setActivities(data)
      } else {
        const data = await res.json()
        console.log('Error response:', data)
        setMessage(`Erro: ${data.error}`)
      }
    } catch (error) {
      console.log('Network error:', error)
      setMessage('Erro de conexão')
    } finally {
      setLoading(false)
    }
  }

  async function loadAuditRequests() {
    try {
      const res = await fetch('/api/audit-requests', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      if (res.ok) {
        const data = await res.json()
        setAuditRequests(data)
      }
    } catch (error) {
      console.log('Erro ao carregar solicitações de auditoria')
    }
  }

  async function handleRevoke(activityId: string) {
    try {
      const res = await fetch(`/api/registrations/${activityId}/revoke`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      if (res.ok) {
        setMessage('Atividade revogada com sucesso!')
        loadActivities()
      } else {
        const data = await res.json()
        setMessage(`Erro: ${data.error}`)
      }
    } catch (error) {
      setMessage('Erro de conexão')
    }
  }

  async function handleAuditReview(requestId: string, status: string, response: string) {
    try {
      const res = await fetch(`/api/audit-requests/${requestId}/review`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          status,
          adminResponse: response
        })
      })

      if (res.ok) {
        setMessage(`Solicitação ${status === 'APPROVED' ? 'aprovada' : 'rejeitada'} com sucesso!`)
        loadAuditRequests()
      } else {
        const data = await res.json()
        setMessage(`Erro: ${data.error}`)
      }
    } catch (error) {
      setMessage('Erro de conexão')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Carregando...</div>
      </div>
    )
  }

  const userActivities = user?.role === 'ADMIN' ? activities : activities.filter(a => a.userId === user?.id)

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold">Sistema de Registro de Atividades</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-700">
                Olá, {user?.name} ({user?.role})
              </span>
              <button
                onClick={logout}
                className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-md text-sm font-medium"
              >
                Sair
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {message && (
          <div className={`mb-4 p-4 rounded-md ${
            message.includes('sucesso') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          }`}>
            {message}
          </div>
        )}

        <div className="px-4 py-6 sm:px-0">
          {/* Seção de Status */}
          <div className="bg-white overflow-hidden shadow rounded-lg mb-6">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                Status da Atividade
              </h3>
              <p className="text-sm text-gray-600 mb-3">
                Sua atividade foi registrada automaticamente no momento do login.
              </p>
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-green-400 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-gray-900">
                    Atividade Registrada
                  </h3>
                  <div className="text-sm text-gray-500">
                    {new Date().toLocaleString('pt-BR')}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Histórico de Atividades */}
          <div className="bg-white shadow overflow-hidden sm:rounded-md mb-6">
            <div className="px-4 py-5 sm:px-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                {user?.role === 'ADMIN' ? 'Todas as Atividades' : 'Minhas Atividades'}
              </h3>
              <p className="mt-1 max-w-2xl text-sm text-gray-500">
                Histórico de registros de atividades
              </p>
            </div>
            <div className="border-t border-gray-200">
              {userActivities.length === 0 ? (
                <div className="px-4 py-5 sm:px-6 text-center text-gray-500">
                  Nenhuma atividade registrada
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        {user?.role === 'ADMIN' && (
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Usuário
                          </th>
                        )}
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Data/Hora
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Ações
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {userActivities.map((activity) => (
                        <tr key={activity.id}>
                          {user?.role === 'ADMIN' && (
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {activity.user?.name}
                            </td>
                          )}
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {new Date(activity.timestamp).toLocaleString('pt-BR')}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              activity.status === 'ACTIVE' 
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {activity.status === 'ACTIVE' ? 'Ativo' : 'Revogado'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            {activity.status === 'ACTIVE' && user?.role === 'ADMIN' && (
                              <button
                                onClick={() => handleRevoke(activity.id)}
                                className="text-red-600 hover:text-red-900 mr-3"
                              >
                                Revogar
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
          {/* Dashboard Admin - Estatísticas */}
          {user?.role === 'ADMIN' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="p-5">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                        <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                        </svg>
                      </div>
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">
                          Total de Atividades
                        </dt>
                        <dd className="text-lg font-medium text-gray-900">
                          {activities.length}
                        </dd>
                      </dl>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="p-5">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center">
                        <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd"></path>
                        </svg>
                      </div>
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">
                          Auditorias Pendentes
                        </dt>
                        <dd className="text-lg font-medium text-gray-900">
                          {auditRequests.filter(r => r.status === 'PENDING').length}
                        </dd>
                      </dl>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="p-5">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                        <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"></path>
                        </svg>
                      </div>
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">
                          Atividades Ativas
                        </dt>
                        <dd className="text-lg font-medium text-gray-900">
                          {activities.filter(a => a.status === 'ACTIVE').length}
                        </dd>
                      </dl>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Solicitações de Auditoria */}
          <div className="bg-white shadow overflow-hidden sm:rounded-md mb-6">
            <div className="px-4 py-5 sm:px-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                {user?.role === 'ADMIN' ? 'Solicitações de Auditoria' : 'Minhas Solicitações'}
              </h3>
            </div>
            <div className="border-t border-gray-200">
              {auditRequests.length === 0 ? (
                <div className="px-4 py-5 sm:px-6 text-center text-gray-500">
                  Nenhuma solicitação encontrada
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        {user?.role === 'ADMIN' && (
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Usuário
                          </th>
                        )}
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Atividade
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Motivo
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                        {user?.role === 'ADMIN' && (
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Ações
                          </th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {auditRequests.map((request) => (
                        <tr key={request.id}>
                          {user?.role === 'ADMIN' && (
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {request.user?.name || 'N/A'}
                            </td>
                          )}
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {request.activity?.timestamp ? new Date(request.activity.timestamp).toLocaleString('pt-BR') : 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {request.reason.replace('_', ' ')}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              request.status === 'PENDING' 
                                ? 'bg-yellow-100 text-yellow-800'
                                : request.status === 'APPROVED'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {request.status === 'PENDING' ? 'Pendente' : 
                               request.status === 'APPROVED' ? 'Aprovado' : 'Rejeitado'}
                            </span>
                          </td>
                          {user?.role === 'ADMIN' && (
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              {request.status === 'PENDING' && (
                                <div className="flex space-x-2">
                                  <button
                                    onClick={() => handleAuditReview(request.id, 'APPROVED', 'Solicitação aprovada')}
                                    className="text-green-600 hover:text-green-900"
                                  >
                                    Aprovar
                                  </button>
                                  <button
                                    onClick={() => handleAuditReview(request.id, 'REJECTED', 'Solicitação rejeitada')}
                                    className="text-red-600 hover:text-red-900"
                                  >
                                    Rejeitar
                                  </button>
                                </div>
                              )}
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default function Home() {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Carregando...</div>
      </div>
    )
  }

  if (!user) {
    return <Login />
  }

  return <DashboardComponent />
}
