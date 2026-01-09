import { useState, useEffect } from 'react'
import { fetchUsers, createUser, updateUser, deleteUser } from './api'
import './index.css'

function App() {
    const [users, setUsers] = useState([])
    const [formData, setFormData] = useState({ name: '', email: '', role: 'user' })
    const [editingId, setEditingId] = useState(null)
    const [error, setError] = useState(null)

    useEffect(() => {
        loadUsers();
    }, [])

    const loadUsers = async () => {
        try {
            const res = await fetchUsers();
            if (res.data) setUsers(res.data);
        } catch (e) {
            console.error(e);
            setError("Failed to load users");
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        try {
            if (editingId) {
                await updateUser(editingId, formData);
            } else {
                await createUser(formData);
            }
            setFormData({ name: '', email: '', role: 'user' });
            setEditingId(null);
            loadUsers();
        } catch (e) {
            setError("Operation failed");
        }
    }

    const handleEdit = (user) => {
        setFormData({ name: user.name, email: user.email, role: user.role });
        setEditingId(user.id);
    }

    const handleDelete = async (id) => {
        if (!confirm("Are you sure?")) return;
        try {
            await deleteUser(id);
            loadUsers();
        } catch (e) {
            setError("Delete failed");
        }
    }

    return (
        <div className="card">
            <h1>User Management</h1>

            {error && <div className="error">{error}</div>}

            <form onSubmit={handleSubmit} style={{ marginBottom: '2rem' }}>
                <h3>{editingId ? 'Edit User' : 'Add User'}</h3>
                <input
                    type="text"
                    placeholder="Name"
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    required
                />
                <input
                    type="email"
                    placeholder="Email"
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    required
                />
                <select
                    value={formData.role}
                    onChange={e => setFormData({ ...formData, role: e.target.value })}
                    style={{ padding: '0.6em', marginRight: '0.5rem' }}
                >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                </select>
                <button type="submit">{editingId ? 'Update' : 'Create'}</button>
                {editingId && <button type="button" onClick={() => { setEditingId(null); setFormData({ name: '', email: '', role: 'user' }) }} style={{ marginLeft: '0.5rem', background: '#555' }}>Cancel</button>}
            </form>

            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {users.map(user => (
                        <tr key={user.id}>
                            <td>{user.id}</td>
                            <td>{user.name}</td>
                            <td>{user.email}</td>
                            <td>{user.role}</td>
                            <td className="actions">
                                <button onClick={() => handleEdit(user)}>Edit</button>
                                <button onClick={() => handleDelete(user.id)} style={{ background: 'darkred' }}>Delete</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

export default App
