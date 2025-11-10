import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAppearance } from '@/hooks/use-appearance';
import AppLayout from '@/layouts/app-layout';
import { Head, useForm } from '@inertiajs/react';
import { Edit3, LayoutGrid, Plus, Table2, UserPlus, Users, X } from 'lucide-react';
import React, { useState } from 'react';

const breadcrumbs = [
  { title: 'Dashboard', href: '/admin/dashboard' },
  { title: 'Manage Employee', href: '/admin/manage-employee' },
];

interface Employee {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  job: string;
  role: string;
}

interface ManageEmployeeProps {
  employees: Employee[];
}

export default function ManageEmployee({ employees }: ManageEmployeeProps) {
  const [showForm, setShowForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [viewMode, setViewMode] = useState<'card' | 'table'>('table');
  const [searchTerm, setSearchTerm] = useState('');

  // Automatically follow system appearance
  useAppearance();

  const { data, setData, post, put, processing, errors, reset } = useForm({
    name: '',
    email: '',
    phone: '',
    address: '',
    job: '',
    role: 'user',
    password: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingEmployee) {
      put(route('admin.employees.update', editingEmployee.id), {
        onSuccess: () => {
          reset();
          setEditingEmployee(null);
          setShowForm(false);
        },
      });
    } else {
      post(route('admin.employees.store'), {
        onSuccess: () => {
          reset();
          setShowForm(false);
        },
      });
    }
  };

  const handleEdit = (employee: Employee) => {
    setEditingEmployee(employee);
    setData({
      name: employee.name,
      email: employee.email,
      phone: employee.phone || '',
      address: employee.address || '',
      job: employee.job || '',
      role: employee.role,
      password: '',
    });
    setShowForm(true);
  };

  // Filter employees based on search term
  const filteredEmployees = employees.filter(employee => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return employee.name.toLowerCase().includes(search) ||
           employee.email.toLowerCase().includes(search) ||
           employee.phone?.toLowerCase().includes(search) ||
           employee.job?.toLowerCase().includes(search) ||
           employee.role.toLowerCase().includes(search);
  });

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Manage Employee" />
      <div className="p-6 sm:p-8 space-y-6 sm:space-y-8 bg-gray-50 dark:bg-gray-950 min-h-screen">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Users className="w-6 h-6 text-blue-600" /> Manage Employee
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400">Create and manage your staff members.</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="hidden sm:inline-flex">{employees.length} employees</Badge>
            <Button onClick={() => { setShowForm(!showForm); setEditingEmployee(null); }} className="inline-flex items-center gap-2">
              {showForm ? <X className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
              {showForm ? 'Cancel' : 'Add New Employee'}
            </Button>
          </div>
        </div>

        {showForm && (
          <Card className="border-0 shadow-md">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-semibold">
                {editingEmployee ? 'Edit Employee' : 'Create Employee'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="name">Name</Label>
                    <Input id="name" value={data.name} onChange={e => setData('name', e.target.value)} className="mt-1 h-11" />
                    {errors.name && <div className="text-red-500 text-xs mt-1">{errors.name}</div>}
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" value={data.email} onChange={e => setData('email', e.target.value)} className="mt-1 h-11" />
                    {errors.email && <div className="text-red-500 text-xs mt-1">{errors.email}</div>}
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input id="phone" value={data.phone} onChange={e => setData('phone', e.target.value)} className="mt-1 h-11" />
                    {errors.phone && <div className="text-red-500 text-xs mt-1">{errors.phone}</div>}
                  </div>
                  <div>
                    <Label htmlFor="address">Address</Label>
                    <Input id="address" value={data.address} onChange={e => setData('address', e.target.value)} className="mt-1 h-11" />
                    {errors.address && <div className="text-red-500 text-xs mt-1">{errors.address}</div>}
                  </div>
                  <div>
                    <Label htmlFor="job">Job</Label>
                    <Input id="job" value={data.job} onChange={e => setData('job', e.target.value)} className="mt-1 h-11" />
                    {errors.job && <div className="text-red-500 text-xs mt-1">{errors.job}</div>}
                  </div>
                  <div>
                    <Label htmlFor="role">Role</Label>
                    <Select value={data.role} onValueChange={value => setData('role', value)}>
                      <SelectTrigger className="mt-1 h-11">
                        <SelectValue placeholder="Select a role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">Admin</SelectItem>
                        <SelectItem value="user">User</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.role && <div className="text-red-500 text-xs mt-1">{errors.role}</div>}
                  </div>
                  <div>
                    <Label htmlFor="password">Password</Label>
                    <Input id="password" type="password" value={data.password} onChange={e => setData('password', e.target.value)} className="mt-1 h-11" />
                    {errors.password && <div className="text-red-500 text-xs mt-1">{errors.password}</div>}
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button type="submit" disabled={processing} className="inline-flex items-center gap-2">
                    <Plus className="w-4 h-4" /> {editingEmployee ? 'Update' : 'Create'} Employee
                  </Button>
                  <Button type="button" variant="outline" onClick={() => { reset(); setEditingEmployee(null); setShowForm(false); }} className="inline-flex items-center gap-2">
                    <X className="w-4 h-4" /> Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Search Bar */}
        <div className="flex justify-between items-end gap-4 mb-6">
          <div className="max-w-md flex-1">
            <Label htmlFor="search">Search Employees</Label>
            <Input 
              id="search" 
              type="text"
              placeholder="Search by name, email, phone, job, or role..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="mt-1"
            />
          </div>
          <div className="flex gap-1 border rounded-md p-1 bg-white dark:bg-gray-800">
            <Button
              variant={viewMode === 'card' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('card')}
              className="h-8"
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'table' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('table')}
              className="h-8"
            >
              <Table2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {viewMode === 'card' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEmployees.map(employee => (
              <div key={employee.id} className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-semibold text-lg dark:text-white">{employee.name}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{employee.email}</p>
                  </div>
                  <Badge variant="secondary" className="capitalize">{employee.role}</Badge>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                    <span className="font-medium">Phone:</span>
                    <span>{employee.phone || '-'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                    <span className="font-medium">Address:</span>
                    <span className="truncate">{employee.address || '-'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                    <span className="font-medium">Job:</span>
                    <span>{employee.job || '-'}</span>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <Button 
                    size="sm" 
                    variant="outline" 
                    onClick={() => handleEdit(employee)} 
                    className="w-full inline-flex items-center justify-center gap-1"
                  >
                    <Edit3 className="w-4 h-4" /> Edit
                  </Button>
                </div>
              </div>
            ))}
            {filteredEmployees.length === 0 && (
              <div className="col-span-full text-center py-8 text-gray-500 dark:text-gray-400">
                No employees found
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm bg-white dark:bg-gray-800">
                <thead className="bg-gray-50 dark:bg-gray-800/60">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-200">Name</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-200">Email</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-200">Phone</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-200">Address</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-200">Job</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-200">Role</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-200">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {filteredEmployees.map(employee => (
                    <tr key={employee.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                      <td className="px-4 py-3 text-gray-900 dark:text-gray-100">{employee.name}</td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{employee.email}</td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{employee.phone || '-'}</td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{employee.address || '-'}</td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{employee.job || '-'}</td>
                      <td className="px-4 py-3 capitalize text-gray-600 dark:text-gray-300">{employee.role}</td>
                      <td className="px-4 py-3">
                        <Button size="sm" variant="outline" onClick={() => handleEdit(employee)} className="inline-flex items-center gap-1">
                          <Edit3 className="w-4 h-4" /> Edit
                        </Button>
                      </td>
                    </tr>
                  ))}
                  {filteredEmployees.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                        No employees found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
