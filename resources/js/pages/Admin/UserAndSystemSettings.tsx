import { useAppearance } from '@/hooks/use-appearance';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const breadcrumbs = [
  { title: 'Dashboard', href: '/admin/dashboard' },
  { title: 'User & System Settings', href: '/admin/user-and-system-settings' },
];

export default function UserAndSystemSettings() {
  // Automatically follow system appearance
  useAppearance();
  // State for data
  const [roles, setRoles] = useState<any[]>([]);
  const [permissions, setPermissions] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [auditLogsPagination, setAuditLogsPagination] = useState<any>({ total: 0, per_page: 10, current_page: 1, last_page: 1 });
  const [systemStats, setSystemStats] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [loadingAuditLogs, setLoadingAuditLogs] = useState(false);
  const [activeTab, setActiveTab] = useState('roles');
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [userAuditLogs, setUserAuditLogs] = useState<any[]>([]);
  const [showAuditModal, setShowAuditModal] = useState(false);
  const [loadingUserLogs, setLoadingUserLogs] = useState(false);
  const [auditLogsPage, setAuditLogsPage] = useState(1);
  const itemsPerPage = 10;

  // State for forms
  const [newRole, setNewRole] = useState({ name: '', description: '', permissions: [] as number[], is_active: true });
  const [newPermission, setNewPermission] = useState({ name: '', description: '', module: '', action: '', is_active: true });
  const [editingRole, setEditingRole] = useState<any>(null);
  const [editingPermission, setEditingPermission] = useState<any>(null);

  // Fetch data
  useEffect(() => {
    setLoading(true);
    Promise.all([
      axios.get('/admin/settings/data'),
      axios.get('/admin/settings/stats'),
    ]).then(([settingsRes, statsRes]) => {
      setRoles(settingsRes.data.roles || []);
      setPermissions(settingsRes.data.permissions || []);
      setUsers(settingsRes.data.users || []);
      setSystemStats(statsRes.data);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  // Fetch paginated audit logs
  const fetchAuditLogs = async (page: number = 1) => {
    setLoadingAuditLogs(true);
    try {
      const res = await axios.get(`/admin/settings/audit-logs?page=${page}&per_page=${itemsPerPage}`);
      if (res.data.data) {
        // Laravel pagination response
        setAuditLogs(res.data.data);
        setAuditLogsPagination({
          total: res.data.total || 0,
          per_page: res.data.per_page || itemsPerPage,
          current_page: res.data.current_page || page,
          last_page: res.data.last_page || 1,
        });
      } else {
        // Fallback if not paginated
        setAuditLogs(res.data || []);
        setAuditLogsPagination({
          total: res.data.length || 0,
          per_page: itemsPerPage,
          current_page: page,
          last_page: Math.ceil((res.data.length || 0) / itemsPerPage),
        });
      }
    } catch (error) {
      console.error('Error fetching audit logs:', error);
      setAuditLogs([]);
    } finally {
      setLoadingAuditLogs(false);
    }
  };

  // Fetch audit logs when tab is active or page changes
  useEffect(() => {
    if (activeTab === 'audit') {
      fetchAuditLogs(auditLogsPage);
    }
  }, [activeTab, auditLogsPage]);

  // Role Management
  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post('/admin/settings/roles', newRole);
      setRoles([...roles, res.data.role]);
      setNewRole({ name: '', description: '', permissions: [], is_active: true });
    } catch (err: any) {
      alert('Error creating role: ' + (err?.response?.data?.message || 'Error'));
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRole) return;
    setLoading(true);
    try {
      const res = await axios.put(`/admin/settings/roles/${editingRole.id}`, editingRole);
      setRoles(roles.map(r => r.id === editingRole.id ? res.data.role : r));
      setEditingRole(null);
    } catch (err: any) {
      alert('Error updating role: ' + (err?.response?.data?.message || 'Error'));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRole = async (roleId: number) => {
    if (!confirm('Are you sure you want to delete this role?')) return;
    setLoading(true);
    try {
      await axios.delete(`/admin/settings/roles/${roleId}`);
      setRoles(roles.filter(r => r.id !== roleId));
    } catch (err: any) {
      alert('Error deleting role: ' + (err?.response?.data?.message || 'Error'));
    } finally {
      setLoading(false);
    }
  };

  // Permission Management
  const handleCreatePermission = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post('/admin/settings/permissions', newPermission);
      setPermissions([...permissions, res.data.permission]);
      setNewPermission({ name: '', description: '', module: '', action: '', is_active: true });
    } catch (err: any) {
      alert('Error creating permission: ' + (err?.response?.data?.message || 'Error'));
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePermission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPermission) return;
    setLoading(true);
    try {
      const res = await axios.put(`/admin/settings/permissions/${editingPermission.id}`, editingPermission);
      setPermissions(permissions.map(p => p.id === editingPermission.id ? res.data.permission : p));
      setEditingPermission(null);
    } catch (err: any) {
      alert('Error updating permission: ' + (err?.response?.data?.message || 'Error'));
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePermission = async (permissionId: number) => {
    if (!confirm('Are you sure you want to delete this permission?')) return;
    setLoading(true);
    try {
      await axios.delete(`/admin/settings/permissions/${permissionId}`);
      setPermissions(permissions.filter(p => p.id !== permissionId));
    } catch (err: any) {
      alert('Error deleting permission: ' + (err?.response?.data?.message || 'Error'));
    } finally {
      setLoading(false);
    }
  };

  // Data Export
  const handleExportData = async (type: string) => {
    setLoading(true);
    try {
      const res = await axios.get(`/admin/settings/export?type=${type}`);
      // Create and download file
      const dataStr = JSON.stringify(res.data.data, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${type}_export_${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err: any) {
      alert('Error exporting data: ' + (err?.response?.data?.message || 'Error'));
    } finally {
      setLoading(false);
    }
  };

  const handleViewUserAudit = (user: any) => {
    setSelectedUser(user);
    setShowAuditModal(true);
    setLoadingUserLogs(true);
    axios.get(`/admin/settings/audit-logs?user_id=${user.id}`)
      .then(res => setUserAuditLogs(res.data.data || res.data))
      .finally(() => setLoadingUserLogs(false));
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="User & System Settings" />
      <div className="p-8 space-y-8 bg-gray-50 dark:bg-gray-900 min-h-screen">
        <h1 className="text-2xl font-bold mb-4 dark:text-white">User & System Settings</h1>

        {/* System Statistics */}
        {systemStats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-blue-50 dark:bg-blue-900 rounded-lg p-4">
              <h3 className="text-blue-800 dark:text-blue-200 font-semibold">Total Users</h3>
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-300">{systemStats.total_users}</p>
            </div>
            <div className="bg-green-50 dark:bg-green-900 rounded-lg p-4">
              <h3 className="text-green-800 dark:text-green-200 font-semibold">Total Products</h3>
              <p className="text-2xl font-bold text-green-600 dark:text-green-300">{systemStats.total_products}</p>
            </div>
            <div className="bg-purple-50 dark:bg-purple-900 rounded-lg p-4">
              <h3 className="text-purple-800 dark:text-purple-200 font-semibold">Total Suppliers</h3>
              <p className="text-2xl font-bold text-purple-600 dark:text-purple-300">{systemStats.total_suppliers}</p>
            </div>
            <div className="bg-orange-50 dark:bg-orange-900 rounded-lg p-4">
              <h3 className="text-orange-800 dark:text-orange-200 font-semibold">Total Sales</h3>
              <p className="text-2xl font-bold text-orange-600 dark:text-orange-300">{systemStats.total_sales}</p>
            </div>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="border-b border-gray-200 dark:border-gray-700">
          <nav className="-mb-px flex space-x-8">
            {[
              { id: 'roles', name: 'Role-Based Access' },
              { id: 'permissions', name: 'Permissions' },
              { id: 'audit', name: 'Audit Logs' },
              { id: 'backup', name: 'Backup & Security' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-500 dark:text-gray-300 hover:text-gray-700 dark:hover:text-gray-200 hover:border-gray-300 dark:hover:border-gray-500'
                }`}
              >
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="mt-8">
          {/* Role-Based Access */}
          {activeTab === 'roles' && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
                <h2 className="text-lg font-semibold mb-4 dark:text-white">Create New Role</h2>
                <form onSubmit={handleCreateRole} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Role Name</label>
                      <input
                        type="text"
                        value={newRole.name}
                        onChange={e => setNewRole({ ...newRole, name: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                      <input
                        type="text"
                        value={newRole.description}
                        onChange={e => setNewRole({ ...newRole, description: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Permissions</label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      {permissions.map(permission => (
                        <label key={permission.id} className="flex items-center">
                          <input
                            type="checkbox"
                            checked={newRole.permissions.includes(permission.id)}
                            onChange={e => {
                              const perms = e.target.checked
                                ? [...newRole.permissions, permission.id]
                                : newRole.permissions.filter((p: number) => p !== permission.id);
                              setNewRole({ ...newRole, permissions: perms });
                            }}
                            className="mr-2"
                          />
                          <span className="text-sm">{permission.name}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
                    disabled={loading}
                  >
                    Create Role
                  </button>
                </form>
              </div>

              {/* Edit Role Form */}
              {editingRole && (
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border-2 border-blue-500">
                  <h2 className="text-lg font-semibold mb-4 dark:text-white">Edit Role</h2>
                  <form onSubmit={handleUpdateRole} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Role Name</label>
                        <input
                          type="text"
                          value={editingRole.name}
                          onChange={e => setEditingRole({ ...editingRole, name: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
                        <input
                          type="text"
                          value={editingRole.description || ''}
                          onChange={e => setEditingRole({ ...editingRole, description: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Permissions</label>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                        {permissions.map(permission => (
                          <label key={permission.id} className="flex items-center">
                            <input
                              type="checkbox"
                              checked={editingRole.permissions?.includes(permission.id)}
                              onChange={e => {
                                const currentPerms = editingRole.permissions || [];
                                const perms = e.target.checked
                                  ? [...currentPerms, permission.id]
                                  : currentPerms.filter((p: number) => p !== permission.id);
                                setEditingRole({ ...editingRole, permissions: perms });
                              }}
                              className="mr-2"
                            />
                            <span className="text-sm dark:text-gray-300">{permission.name}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        type="submit"
                        className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
                        disabled={loading}
                      >
                        Update Role
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingRole(null)}
                        className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}

              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
                <h2 className="text-lg font-semibold mb-4 dark:text-white">Existing Roles</h2>
                <div className="space-y-4">
                  {roles.map(role => (
                    <div key={role.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold">{role.name}</h3>
                          <p className="text-gray-600 text-sm">{role.description}</p>
                          <div className="mt-2">
                            <span className="text-xs text-gray-500">Permissions:</span>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {role.permissions?.map((perm: any) => (
                                <span key={perm.id} className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                                  {perm.name}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => {
                              // Ensure permissions are in the correct format (array of IDs)
                              const rolePermissions = role.permissions?.map((p: any) => typeof p === 'object' ? p.id : p) || [];
                              setEditingRole({ ...role, permissions: rolePermissions });
                            }}
                            className="text-blue-600 hover:text-blue-800 text-sm"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteRole(role.id)}
                            className="text-red-600 hover:text-red-800 text-sm"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Permissions */}
          {activeTab === 'permissions' && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
                <h2 className="text-lg font-semibold mb-4 dark:text-white">Create New Permission</h2>
                <form onSubmit={handleCreatePermission} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Permission Name</label>
                      <input
                        type="text"
                        value={newPermission.name}
                        onChange={e => setNewPermission({ ...newPermission, name: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                      <input
                        type="text"
                        value={newPermission.description}
                        onChange={e => setNewPermission({ ...newPermission, description: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Module</label>
                      <select
                        value={newPermission.module}
                        onChange={e => setNewPermission({ ...newPermission, module: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required
                      >
                        <option value="">Select Module</option>
                        <option value="inventory">Inventory</option>
                        <option value="suppliers">Suppliers</option>
                        <option value="sales">Sales</option>
                        <option value="reports">Reports</option>
                        <option value="users">Users</option>
                        <option value="settings">Settings</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Action</label>
                      <select
                        value={newPermission.action}
                        onChange={e => setNewPermission({ ...newPermission, action: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required
                      >
                        <option value="">Select Action</option>
                        <option value="view">View</option>
                        <option value="create">Create</option>
                        <option value="update">Update</option>
                        <option value="delete">Delete</option>
                        <option value="export">Export</option>
                      </select>
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
                    disabled={loading}
                  >
                    Create Permission
                  </button>
                </form>
              </div>

              {/* Edit Permission Form */}
              {editingPermission && (
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border-2 border-blue-500">
                  <h2 className="text-lg font-semibold mb-4 dark:text-white">Edit Permission</h2>
                  <form onSubmit={handleUpdatePermission} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Permission Name</label>
                        <input
                          type="text"
                          value={editingPermission.name}
                          onChange={e => setEditingPermission({ ...editingPermission, name: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
                        <input
                          type="text"
                          value={editingPermission.description || ''}
                          onChange={e => setEditingPermission({ ...editingPermission, description: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Module</label>
                        <select
                          value={editingPermission.module}
                          onChange={e => setEditingPermission({ ...editingPermission, module: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                          required
                        >
                          <option value="">Select Module</option>
                          <option value="inventory">Inventory</option>
                          <option value="suppliers">Suppliers</option>
                          <option value="sales">Sales</option>
                          <option value="reports">Reports</option>
                          <option value="users">Users</option>
                          <option value="settings">Settings</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Action</label>
                        <select
                          value={editingPermission.action}
                          onChange={e => setEditingPermission({ ...editingPermission, action: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                          required
                        >
                          <option value="">Select Action</option>
                          <option value="view">View</option>
                          <option value="create">Create</option>
                          <option value="update">Update</option>
                          <option value="delete">Delete</option>
                          <option value="export">Export</option>
                        </select>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        type="submit"
                        className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
                        disabled={loading}
                      >
                        Update Permission
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingPermission(null)}
                        className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}

              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
                <h2 className="text-lg font-semibold mb-4 dark:text-white">Existing Permissions</h2>
                <div className="overflow-x-auto">
                  <table className="w-full divide-y divide-gray-200 dark:divide-gray-700" style={{ tableLayout: 'fixed', width: '100%' }}>
                    <colgroup>
                      <col style={{ width: '35%' }} />
                      <col style={{ width: '20%' }} />
                      <col style={{ width: '20%' }} />
                      <col style={{ width: '25%' }} />
                    </colgroup>
                    <thead className="bg-gray-50 dark:bg-gray-700">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Name</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Module</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Action</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                      {permissions.map(permission => (
                        <tr key={permission.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                          <td className="px-6 py-4">
                            <div>
                              <div className="text-sm font-medium text-gray-900 dark:text-gray-100">{permission.name}</div>
                              <div className="text-sm text-gray-500 dark:text-gray-400">{permission.description}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-100 whitespace-nowrap">
                            {permission.module || '-'}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-100 whitespace-nowrap">
                            {permission.action || '-'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <button
                              onClick={() => setEditingPermission(permission)}
                              className="text-blue-600 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300 mr-3"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeletePermission(permission.id)}
                              className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Audit Logs */}
          {activeTab === 'audit' && (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
              <h2 className="text-lg font-semibold mb-4 dark:text-white">Audit Logs</h2>
              {loadingAuditLogs ? (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">Loading audit logs...</div>
              ) : (
                <>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                      <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">User</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Action</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Module</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Description</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Date</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        {auditLogs.length > 0 ? (
                          auditLogs.map(log => (
                            <tr key={log.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                {log.user?.name || 'System'}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">{log.action}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">{log.module}</td>
                              <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-100">{log.description}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                {new Date(log.created_at).toLocaleString()}
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={5} className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                              No audit logs found
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination Controls */}
                  {auditLogsPagination.last_page > 1 && (
                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        Showing {((auditLogsPagination.current_page - 1) * auditLogsPagination.per_page) + 1} to {Math.min(auditLogsPagination.current_page * auditLogsPagination.per_page, auditLogsPagination.total)} of {auditLogsPagination.total} audit logs
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const newPage = Math.max(1, auditLogsPage - 1);
                            setAuditLogsPage(newPage);
                          }}
                          disabled={auditLogsPage === 1}
                        >
                          <ChevronLeft className="h-4 w-4" />
                          Previous
                        </Button>
                        <div className="flex items-center gap-1">
                          {Array.from({ length: auditLogsPagination.last_page }, (_, i) => i + 1).map(page => {
                            // Show first page, last page, current page, and pages around current
                            if (
                              page === 1 ||
                              page === auditLogsPagination.last_page ||
                              (page >= auditLogsPage - 1 && page <= auditLogsPage + 1)
                            ) {
                              return (
                                <Button
                                  key={page}
                                  variant={auditLogsPage === page ? 'default' : 'outline'}
                                  size="sm"
                                  onClick={() => setAuditLogsPage(page)}
                                  className="min-w-[2.5rem]"
                                >
                                  {page}
                                </Button>
                              );
                            } else if (page === auditLogsPage - 2 || page === auditLogsPage + 2) {
                              return (
                                <span key={page} className="px-2 text-gray-500">
                                  ...
                                </span>
                              );
                            }
                            return null;
                          })}
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const newPage = Math.min(auditLogsPagination.last_page, auditLogsPage + 1);
                            setAuditLogsPage(newPage);
                          }}
                          disabled={auditLogsPage === auditLogsPagination.last_page}
                        >
                          Next
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* Backup & Security */}
          {activeTab === 'backup' && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
                <h2 className="text-lg font-semibold mb-4 dark:text-white">Data Export</h2>
                <p className="text-gray-600 dark:text-gray-300 mb-4">Export system data for backup and analysis purposes.</p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { type: 'users', name: 'Users', color: 'blue' },
                    { type: 'products', name: 'Products', color: 'green' },
                    { type: 'suppliers', name: 'Suppliers', color: 'purple' },
                    { type: 'sales', name: 'Sales', color: 'orange' },
                    { type: 'audit_logs', name: 'Audit Logs', color: 'red' },
                    { type: 'all', name: 'All Data', color: 'gray' },
                  ].map(item => (
                    <button
                      key={item.type}
                      onClick={() => handleExportData(item.type)}
                      className={`bg-${item.color}-100 text-${item.color}-800 px-4 py-3 rounded-lg hover:bg-${item.color}-200 transition-colors`}
                      disabled={loading}
                    >
                      <div className="font-medium">{item.name}</div>
                      <div className="text-sm opacity-75">Export {item.type}</div>
                    </button>
                  ))}
                  {/* Download Database Button */}
                 
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
                <h2 className="text-lg font-semibold mb-4 dark:text-white">System Security</h2>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div>
                      <h3 className="font-medium dark:text-white">Audit Logging</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-300">Track all user actions and system changes</p>
                    </div>
                    <span className="text-green-600 font-medium">Active</span>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div>
                      <h3 className="font-medium dark:text-white">Role-Based Access Control</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-300">Granular permissions for different user roles</p>
                    </div>
                    <span className="text-green-600 font-medium">Active</span>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div>
                      <h3 className="font-medium dark:text-white">Data Encryption</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-300">Sensitive data is encrypted at rest</p>
                    </div>
                    <span className="text-green-600 font-medium">Active</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Audit Log Modal */}
      {showAuditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="relative bg-white dark:bg-gray-800 rounded-lg p-6 max-w-2xl w-full shadow-lg">
            <button
              onClick={() => setShowAuditModal(false)}
              className="absolute top-2 right-2 text-gray-500 dark:text-gray-300 hover:text-gray-700 dark:hover:text-white"
              aria-label="Close"
            >
              ×
            </button>
            <h2 className="text-lg font-semibold mb-4 dark:text-white">
              Audit Log for {selectedUser?.name}
            </h2>
            {loadingUserLogs ? (
              <div className="text-gray-500 dark:text-gray-300">Loading...</div>
            ) : userAuditLogs.length === 0 ? (
              <div className="text-gray-500 dark:text-gray-300">No activity found.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-800">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Action</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Module</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Description</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Date</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {userAuditLogs.map(log => (
                      <tr key={log.id}>
                        <td className="px-4 py-2 text-sm">{log.action}</td>
                        <td className="px-4 py-2 text-sm">{log.module}</td>
                        <td className="px-4 py-2 text-sm">{log.description}</td>
                        <td className="px-4 py-2 text-sm text-gray-500 dark:text-gray-300">
                          {new Date(log.created_at).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </AppLayout>
  );
}
