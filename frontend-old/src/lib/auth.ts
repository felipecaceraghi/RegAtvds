export function getToken(){
  return localStorage.getItem('token')
}
export function setToken(t: string){
  localStorage.setItem('token', t)
}
export function clearToken(){
  localStorage.removeItem('token')
}

export async function apiFetch(path: string, opts: RequestInit = {}){
  const token = getToken()
  const headers = Object.assign({}, opts.headers || {}, token ? { Authorization: 'Bearer '+token } : {})
  const res = await fetch(path, Object.assign({}, opts, { headers }))
  return res
}
