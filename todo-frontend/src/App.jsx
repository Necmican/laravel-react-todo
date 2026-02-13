import React, { useEffect, useState } from 'react';
import axios from 'axios';

function App() {
  // --- STATE ---
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [role, setRole] = useState(localStorage.getItem('role') || 'user');
  const [view, setView] = useState('personal'); 

  const [todos, setTodos] = useState([]);      
  const [users, setUsers] = useState([]);      
  const [allPermissions, setAllPermissions] = useState([]); 
  const [loading, setLoading] = useState(false);

  // Modal State
  const [editingUser, setEditingUser] = useState(null); 
  const [selectedPerms, setSelectedPerms] = useState([]); 

  // Form Verileri
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');

  // Başlangıç
  useEffect(() => {
    if (token) {
      if (view === 'personal') fetchPersonalTodos();
      if (view === 'admin_users' && role === 'admin') {
        fetchUsers();
        fetchPermissions(); 
      }
    }
  }, [token, view]);

  // --- API İSTEKLERİ ---
  const fetchPersonalTodos = async () => {
    setLoading(true);
    try {
      const res = await axios.get('http://127.0.0.1:8000/api/todos', { headers: { Authorization: `Bearer ${token}` } });
      setTodos(Array.isArray(res.data) ? res.data : res.data.data || []);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await axios.get('http://127.0.0.1:8000/api/admin/users', { headers: { Authorization: `Bearer ${token}` } });
      setUsers(res.data);
    } catch (err) { alert("Kullanıcılar yüklenemedi"); } finally { setLoading(false); }
  };

  const fetchPermissions = async () => {
    try {
      const res = await axios.get('http://127.0.0.1:8000/api/admin/permissions', { headers: { Authorization: `Bearer ${token}` } });
      setAllPermissions(res.data);
    } catch (err) { console.error(err); }
  };

  const handleUpdateUser = async () => {
    if (!editingUser) return;
    try {
      await axios.put(`http://127.0.0.1:8000/api/admin/users/${editingUser.id}`, 
        { 
          name: editingUser.name,
          email: editingUser.email,
          role: editingUser.role,
          permissions: selectedPerms 
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Güncellendi! ✅");
      setEditingUser(null);
      fetchUsers();
    } catch (error) { alert("Hata!"); }
  };

  // --- TODO EKLEME / SİLME ---
  const handleAddTodo = async (e) => {
    e.preventDefault();
    if(!newTitle) return;
    try {
      const res = await axios.post('http://127.0.0.1:8000/api/todos', 
        { title: newTitle, description: newDesc },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setTodos([res.data.data || res.data, ...todos]);
      setNewTitle(''); setNewDesc('');
    } catch (err) { alert("Hata!"); }
  };

  const handleDelete = async (id) => {
    if(!window.confirm("Silinsin mi?")) return;
    try {
      await axios.delete(`http://127.0.0.1:8000/api/todos/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      setTodos(todos.filter(t => t.id !== id));
    } catch (err) { alert("Hata!"); }
  };

  // --- YARDIMCI ---
  const openEditModal = (user) => {
    setEditingUser(user);
    // Hangi izinlerin tikli olacağını belirler
    // Veritabanındaki 'key' veya 'name' neyse onu eşleştirir.
    const userPermKeys = user.permissions ? user.permissions.map(p => p.key || p.name) : [];
    setSelectedPerms(userPermKeys);
  };

  const togglePermission = (permKey) => {
    if (selectedPerms.includes(permKey)) {
      setSelectedPerms(selectedPerms.filter(k => k !== permKey));
    } else {
      setSelectedPerms([...selectedPerms, permKey]);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://127.0.0.1:8000/api/login', { email, password });
      const tkn = res.data.access_token;
      const uRole = res.data.user ? res.data.user.role : 'user';
      localStorage.setItem('token', tkn); localStorage.setItem('role', uRole);
      setToken(tkn); setRole(uRole); setView('personal');
    } catch (err) { alert("Giriş başarısız!"); }
  };

  const handleLogout = () => { localStorage.clear(); setToken(''); setRole('user'); setView('personal'); };

  // --- EKRAN ---
  return (
    <div style={{ padding: '20px', fontFamily: 'Arial', backgroundColor: '#f4f4f9', minHeight: '100vh', color: '#333' }}>
      
      {!token ? (
        // GİRİŞ EKRANI
        <div style={{ maxWidth: '400px', margin: '50px auto', background: '#fff', padding: '30px', borderRadius: '10px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
          <h2 style={{ textAlign: 'center' }}>Sisteme Giriş</h2>
          <form onSubmit={handleLogin}>
            <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} style={{ width: '100%', padding: '10px', marginBottom: '10px' }} />
            <input type="password" placeholder="Şifre" value={password} onChange={e => setPassword(e.target.value)} style={{ width: '100%', padding: '10px', marginBottom: '10px' }} />
            <button type="submit" style={{ width: '100%', padding: '10px', background: '#007bff', color: 'white', border: 'none', borderRadius: '5px' }}>Giriş Yap</button>
          </form>
        </div>
      ) : (
        // ANA İÇERİK
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          
          {/* ÜST MENÜ */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', background: 'white', padding: '15px', borderRadius: '10px' }}>
            <h2 style={{ margin: 0 }}>{view === 'admin_users' ? '🛡️ Kullanıcı Yönetimi' : '📝 Görevlerim'}</h2>
            <div style={{ display: 'flex', gap: '10px' }}>
              {role === 'admin' && (
                <>
                  <button onClick={() => setView('personal')} style={{ padding: '8px 15px', borderRadius: '5px', background: view === 'personal' ? '#007bff' : '#eee', color: view === 'personal' ? 'white' : 'black', border:'none', cursor:'pointer' }}>Görevlerim</button>
                  <button onClick={() => setView('admin_users')} style={{ padding: '8px 15px', borderRadius: '5px', background: view === 'admin_users' ? '#6f42c1' : '#eee', color: view === 'admin_users' ? 'white' : 'black', border:'none', cursor:'pointer' }}>👥 Kullanıcı Paneli</button>
                </>
              )}
              <button onClick={handleLogout} style={{ background: '#dc3545', color: 'white', padding: '8px 15px', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>Çıkış</button>
            </div>
          </div>

          {/* ADMIN PANELI */}
          {view === 'admin_users' && role === 'admin' && (
            <div style={{ background: 'white', borderRadius: '8px', padding: '20px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#eee', textAlign: 'left' }}>
                    <th style={{ padding: '10px' }}>Kullanıcı</th>
                    <th style={{ padding: '10px' }}>Rol</th>
                    <th style={{ padding: '10px' }}>İzinler</th>
                    <th style={{ padding: '10px' }}>İşlem</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ padding: '10px' }}>{u.name} <br/><small>{u.email}</small></td>
                      <td style={{ padding: '10px' }}>{u.role}</td>
                      <td style={{ padding: '10px' }}>
                        {u.permissions?.map(p => (
                          <span key={p.id} style={{ background: '#e2e6ea', padding: '2px 5px', borderRadius: '4px', fontSize: '11px', margin: '2px' }}>
                            {p.name || p.key}
                          </span>
                        ))}
                      </td>
                      <td style={{ padding: '10px' }}>
                        <button onClick={() => openEditModal(u)} style={{ background: '#ffc107', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor:'pointer' }}>✏️ Düzenle</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* MODAL */}
          {editingUser && (
            <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex:1000 }}>
              <div style={{ background: 'white', padding: '20px', borderRadius: '10px', width: '400px' }}>
                <h3>Düzenle: {editingUser.name}</h3>
                
                <label>Rol:</label>
                <select value={editingUser.role} onChange={e => setEditingUser({...editingUser, role: e.target.value})} style={{width:'100%', padding:'8px', marginBottom:'15px'}}>
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>

                <label>İzinler:</label>
                <div style={{ border: '1px solid #ddd', padding: '10px', maxHeight: '150px', overflowY: 'auto', marginBottom:'15px' }}>
                  {allPermissions.map(perm => (
                    <div key={perm.id}>
                      <label style={{ cursor:'pointer' }}>
                        <input 
                          type="checkbox" 
                          checked={selectedPerms.includes(perm.key || perm.name)}
                          onChange={() => togglePermission(perm.key || perm.name)}
                          style={{marginRight:'5px'}}
                        />
                        {perm.name || perm.key}
                      </label>
                    </div>
                  ))}
                </div>

                <div style={{display:'flex', gap:'10px', justifyContent:'flex-end'}}>
                  <button onClick={() => setEditingUser(null)} style={{padding:'8px 15px'}}>İptal</button>
                  <button onClick={handleUpdateUser} style={{background:'#28a745', color:'white', border:'none', padding:'8px 15px', borderRadius:'5px'}}>Kaydet</button>
                </div>
              </div>
            </div>
          )}

          {/* KİŞİSEL GÖREVLER (BURASI ÇÖKMÜŞTÜ, ŞİMDİ DÜZELDİ) */}
          {view === 'personal' && (
             <div>
                {/* EKLEME FORMU */}
                <div style={{ background: 'white', padding: '20px', borderRadius: '8px', marginBottom: '20px' }}>
                  <h3>➕ Görev Ekle</h3>
                  <form onSubmit={handleAddTodo} style={{ display: 'flex', gap: '10px' }}>
                    <input value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder="Başlık" style={{ flex: 1, padding: '10px', border:'1px solid #ddd', borderRadius:'4px' }} />
                    <input value={newDesc} onChange={e => setNewDesc(e.target.value)} placeholder="Açıklama" style={{ flex: 1, padding: '10px', border:'1px solid #ddd', borderRadius:'4px' }} />
                    <button type="submit" style={{ background: '#28a745', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '4px', cursor:'pointer' }}>Ekle</button>
                  </form>
                </div>

                {/* LİSTE */}
                {todos.map(t => (
                  <div key={t.id} style={{ background: 'white', padding: '15px', marginBottom: '10px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', border: '1px solid #eee' }}>
                    <div>
                      <strong>{t.title}</strong>
                      <div style={{color:'#666'}}>{t.description}</div>
                    </div>
                    <button onClick={() => handleDelete(t.id)} style={{ background: '#ff4d4d', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor:'pointer' }}>Sil</button>
                  </div>
                ))}
             </div>
          )}

        </div>
      )}
    </div>
  );
}

export default App;