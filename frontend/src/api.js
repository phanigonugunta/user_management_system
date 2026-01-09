export const fetchUsers = async () => {
    const res = await fetch('/api/users');
    return res.json();
};

export const createUser = async (user) => {
    const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(user)
    });
    return res.json();
};

export const updateUser = async (id, user) => {
    const res = await fetch(`/api/users/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(user)
    });
    return res.json();
};

export const deleteUser = async (id) => {
    const res = await fetch(`/api/users/${id}`, {
        method: 'DELETE'
    });
    return res.json();
};
