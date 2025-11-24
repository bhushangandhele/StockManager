import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Edit, CheckCircle, XCircle, Shield, RefreshCw, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

interface AdminUser {
    id: number;
    username: string;
    storeName: string;
    email?: string;
    role: string;
    status?: string;
    subscriptionStatus: string;
    subscriptionExpiry?: string;
    createdAt: string;
}

export const AdminPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [users, setUsers] = useState<AdminUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
    const [showEditModal, setShowEditModal] = useState(false);

    // Edit Form State
    const [editForm, setEditForm] = useState({
        username: '',
        storeName: '',
        password: '',
        status: 'active',
        subscriptionStatus: 'active',
        subscriptionExpiry: ''
    });

    useEffect(() => {
        if (user?.role !== 'admin') {
            toast.error('Access Denied: Admin only');
            navigate('/');
            return;
        }
        fetchUsers();
    }, [user, navigate]);

    const fetchUsers = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/admin/users/all');
            if (response.ok) {
                const data = await response.json();
                setUsers(data);
            } else {
                toast.error('Failed to fetch users');
            }
        } catch (error) {
            toast.error('Error connecting to server');
        } finally {
            setLoading(false);
        }
    };

    const handleEditClick = (u: AdminUser) => {
        setEditingUser(u);
        setEditForm({
            username: u.username,
            storeName: u.storeName,
            password: '', // Don't show existing password
            status: u.status || 'active',
            subscriptionStatus: u.subscriptionStatus || 'active',
            subscriptionExpiry: u.subscriptionExpiry ? u.subscriptionExpiry.split('T')[0] : ''
        });
        setShowEditModal(true);
    };

    const handleStatusChange = async (userId: number, newStatus: string) => {
        try {
            const response = await fetch(`http://localhost:5000/api/admin/users/${userId}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus })
            });

            if (response.ok) {
                toast.success(`User status updated to ${newStatus}`);
                fetchUsers();
            } else {
                toast.error('Failed to update status');
            }
        } catch (error) {
            toast.error('Error updating status');
        }
    };

    const handleDeleteUser = async (userId: number, username: string) => {
        if (window.confirm(`Are you sure you want to delete user "${username}"? This will prevent them from logging in.`)) {
            try {
                const response = await fetch(`http://localhost:5000/api/admin/users/${userId}`, {
                    method: 'DELETE'
                });

                if (response.ok) {
                    toast.success('User deleted successfully');
                    fetchUsers();
                } else {
                    toast.error('Failed to delete user');
                }
            } catch (error) {
                toast.error('Error deleting user');
            }
        }
    };

    const handleUpdateUser = async () => {
        if (!editingUser) return;

        try {
            const response = await fetch(`http://localhost:5000/api/admin/users/${editingUser.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(editForm)
            });

            if (response.ok) {
                toast.success('User updated successfully');
                setShowEditModal(false);
                fetchUsers();
            } else {
                toast.error('Failed to update user');
            }
        } catch (error) {
            toast.error('Error updating user');
        }
    };

    if (loading) return <div className="p-8 text-center">Loading admin panel...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                    <Shield className="text-blue-600" />
                    Admin Dashboard
                </h1>
                <button onClick={fetchUsers} className="p-2 text-gray-500 hover:text-blue-600">
                    <RefreshCw size={20} />
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <h3 className="text-gray-500 text-sm font-medium">Total Users</h3>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{users.length}</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <h3 className="text-gray-500 text-sm font-medium">Active Subscriptions</h3>
                    <p className="text-3xl font-bold text-green-600 mt-2">
                        {users.filter(u => u.subscriptionStatus === 'active').length}
                    </p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <h3 className="text-gray-500 text-sm font-medium">Expired Subscriptions</h3>
                    <p className="text-3xl font-bold text-red-600 mt-2">
                        {users.filter(u => u.subscriptionStatus === 'expired').length}
                    </p>
                </div>
            </div>

            {/* Users Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h2 className="text-lg font-semibold text-gray-900">User Management</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Store</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subscription</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {users.map((u) => (
                                <tr key={u.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="font-medium text-gray-900">{u.username}</div>
                                        <div className="text-xs text-gray-500">ID: {u.id}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-gray-600">{u.storeName}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <select
                                            className={`px-2 py-1 text-xs rounded-full border-0 cursor-pointer ${u.status === 'active' ? 'bg-green-100 text-green-800' :
                                                u.status === 'suspended' ? 'bg-orange-100 text-orange-800' :
                                                    u.status === 'inactive' ? 'bg-gray-100 text-gray-800' :
                                                        'bg-red-100 text-red-800'
                                                }`}
                                            value={u.status || 'active'}
                                            onChange={(e) => handleStatusChange(u.id, e.target.value)}
                                        >
                                            <option value="active">Active</option>
                                            <option value="inactive">Inactive</option>
                                            <option value="suspended">Suspended</option>
                                            <option value="deleted">Deleted</option>
                                        </select>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 py-1 text-xs rounded-full ${u.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800'
                                            }`}>
                                            {u.role}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center gap-2">
                                            {u.subscriptionStatus === 'active' ? (
                                                <CheckCircle size={16} className="text-green-500" />
                                            ) : (
                                                <XCircle size={16} className="text-red-500" />
                                            )}
                                            <span className={`text-sm ${u.subscriptionStatus === 'active' ? 'text-green-700' : 'text-red-700'
                                                }`}>
                                                {u.subscriptionStatus?.toUpperCase()}
                                            </span>
                                        </div>
                                        {u.subscriptionExpiry && (
                                            <div className="text-xs text-gray-500 mt-1">
                                                Exp: {new Date(u.subscriptionExpiry).toLocaleDateString()}
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <div className="flex justify-end gap-2">
                                            <button
                                                onClick={() => handleEditClick(u)}
                                                className="text-blue-600 hover:text-blue-900"
                                                title="Edit User"
                                            >
                                                <Edit size={18} />
                                            </button>
                                            <button
                                                onClick={() => handleDeleteUser(u.id, u.username)}
                                                className="text-red-600 hover:text-red-900"
                                                title="Delete User"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Edit User Modal */}
            {showEditModal && editingUser && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 w-[500px]">
                        <h3 className="text-lg font-bold mb-4">Edit User: {editingUser.username}</h3>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Store Name</label>
                                <input
                                    type="text"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                    value={editForm.storeName}
                                    onChange={(e) => setEditForm({ ...editForm, storeName: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">New Password (Optional)</label>
                                <input
                                    type="password"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                    placeholder="Leave blank to keep current"
                                    value={editForm.password}
                                    onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Subscription Status</label>
                                    <select
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                        value={editForm.subscriptionStatus}
                                        onChange={(e) => setEditForm({ ...editForm, subscriptionStatus: e.target.value })}
                                    >
                                        <option value="active">Active</option>
                                        <option value="expired">Expired</option>
                                        <option value="suspended">Suspended</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date</label>
                                    <input
                                        type="date"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                        value={editForm.subscriptionExpiry}
                                        onChange={(e) => setEditForm({ ...editForm, subscriptionExpiry: e.target.value })}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-6">
                            <button
                                onClick={() => setShowEditModal(false)}
                                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleUpdateUser}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                            >
                                Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
