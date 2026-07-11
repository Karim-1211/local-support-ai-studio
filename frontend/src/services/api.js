const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api";

export function getStoredToken() {
  return localStorage.getItem("localsupport-access-token");
}

export function setStoredToken(token) {
  if (token) localStorage.setItem("localsupport-access-token", token);
  else localStorage.removeItem("localsupport-access-token");
}

function authHeaders(headers = {}) {
  const token = getStoredToken();
  return token ? {...headers, Authorization: `Bearer ${token}`} : headers;
}

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: authHeaders(options.headers || {}),
  });
  if (!response.ok) {
    let message = `Request failed with status ${response.status}.`;
    try { const payload = await response.json(); message = payload.detail || message; } catch {}
    const error = new Error(message); error.status = response.status; throw error;
  }
  if (response.status === 204) return null;
  return response.json();
}

export const registerUser = payload => request('/auth/register', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload)});
export const loginUser = payload => request('/auth/login', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload)});
export const getCurrentUser = () => request('/auth/me');
export const getAdminOverview = () => request('/admin/overview');
export const getAdminUsers = () => request('/admin/users');
export const updateAdminUser = (id,payload) => request(`/admin/users/${id}`, {method:'PATCH', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload)});

export const getHealth=()=>request('/health');
export const getSources=()=>request('/sources');
export const getConversations=()=>request('/conversations');
export const getFolders=()=>request('/folders');
export const getConversation=id=>request(`/conversations/${id}`);
export const updateConversation=(id,payload)=>request(`/conversations/${id}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
export const toggleConversationPin=id=>request(`/conversations/${id}/pin`,{method:'PATCH'});
export const deleteConversation=id=>request(`/conversations/${id}`,{method:'DELETE'});
export const createFolder=name=>request('/folders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name})});
export const renameFolder=(id,name)=>request(`/folders/${id}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({name})});
export const deleteFolder=id=>request(`/folders/${id}`,{method:'DELETE'});
export function uploadSource(file){const f=new FormData();f.append('file',file);return request('/sources/upload',{method:'POST',body:f})}
export const addWebsiteSource=(url,name)=>request('/sources/website',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url,name:name||null})});
export const toggleSource=(id,is_enabled)=>request(`/sources/${id}/toggle`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({is_enabled})});
export const reindexSource=id=>request(`/sources/${id}/reindex`,{method:'POST'});
export const deleteSource=id=>request(`/sources/${id}`,{method:'DELETE'});

export async function streamChat(message, conversationId, onEvent, signal) {
  const response = await fetch(`${API_BASE_URL}/chat/stream`, {
    method: 'POST',
    headers: authHeaders({'Content-Type':'application/json'}),
    body: JSON.stringify({message, conversation_id: conversationId || null}),
    signal,
  });
  if (!response.ok) {
    let text = `Streaming request failed with status ${response.status}.`;
    try { const payload = await response.json(); text = payload.detail || text; } catch {}
    throw new Error(text);
  }
  if (!response.body) throw new Error('No streaming response body.');
  const reader=response.body.getReader(), decoder=new TextDecoder(); let buffer='';
  while(true){const {value,done}=await reader.read();if(done)break;buffer+=decoder.decode(value,{stream:true});const lines=buffer.split('\n');buffer=lines.pop()||'';for(const line of lines){if(line.trim())onEvent(JSON.parse(line));}}
  if(buffer.trim()) onEvent(JSON.parse(buffer));
}
