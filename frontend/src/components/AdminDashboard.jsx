import {Activity, Database, MessageSquare, ShieldCheck, Users, X} from "lucide-react";
import {useEffect, useState} from "react";
import {getAdminOverview, getAdminUsers, updateAdminUser} from "../services/api";

export default function AdminDashboard({onClose}) {
  const [overview,setOverview]=useState(null), [users,setUsers]=useState([]), [error,setError]=useState("");
  async function refresh(){try{const [o,u]=await Promise.all([getAdminOverview(),getAdminUsers()]);setOverview(o);setUsers(u)}catch(e){setError(e.message)}}
  useEffect(()=>{void refresh()},[]);
  async function patch(user,payload){await updateAdminUser(user.id,payload);await refresh()}
  return <div className="admin-overlay" role="dialog" aria-modal="true"><section className="admin-panel">
    <header><div><p>ADMINISTRATION</p><h2>AI Studio Command Center</h2></div><button onClick={onClose}><X/></button></header>
    {error && <div className="auth-error">{error}</div>}
    {overview && <div className="admin-metrics">
      <article><Users/><strong>{overview.users}</strong><span>Total users</span></article>
      <article><ShieldCheck/><strong>{overview.active_users}</strong><span>Active users</span></article>
      <article><MessageSquare/><strong>{overview.conversations}</strong><span>Conversations</span></article>
      <article><Database/><strong>{overview.sources}</strong><span>Sources</span></article>
      <article><Activity/><strong>{overview.chunks}</strong><span>Indexed chunks</span></article>
    </div>}
    <div className="admin-users"><div className="admin-section-title"><h3>User management</h3><span>{users.length} accounts</span></div>
      <div className="admin-table"><div className="admin-row admin-head"><span>User</span><span>Role</span><span>Status</span><span>Joined</span></div>
      {users.map(user=><div className="admin-row" key={user.id}><span><strong>{user.full_name}</strong><small>{user.email}</small></span><span><select value={user.role} onChange={e=>patch(user,{role:e.target.value})}><option value="user">User</option><option value="admin">Admin</option></select></span><span><button className={user.is_active?"user-active":"user-disabled"} onClick={()=>patch(user,{is_active:!user.is_active})}>{user.is_active?"Active":"Disabled"}</button></span><span>{new Date(user.created_at).toLocaleDateString()}</span></div>)}</div>
    </div>
  </section></div>
}
