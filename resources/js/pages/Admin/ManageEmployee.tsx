import React, { useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head, useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAppearance } from '@/hooks/use-appearance';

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

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Manage Employee" />
      <div className="p-8 space-y-8 bg-gray-50 dark:bg-gray-900 min-h-screen">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold dark:text-white">Manage Employee</h1>
          <Button onClick={() => { setShowForm(!showForm); setEditingEmployee(null); }}>
            {showForm ? 'Cancel' : 'Add New Employee'}
          </Button>
        </div>

        {showForm && (
          <form onSubmit={handleSubmit} className="space-y-6 bg-white dark:bg-gray-800 rounded shadow p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="name">Name</Label>
                <Input id="name" value={data.name} onChange={e => setData('name', e.target.value)} />
                {errors.name && <div className="text-red-500 text-xs mt-1">{errors.name}</div>}
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={data.email} onChange={e => setData('email', e.target.value)} />
                {errors.email && <div className="text-red-500 text-xs mt-1">{errors.email}</div>}
              </div>
              <div>
                <Label htmlFor="phone">Phone Number</Label>
                <Input id="phone" value={data.phone} onChange={e => setData('phone', e.target.value)} />
                {errors.phone && <div className="text-red-500 text-xs mt-1">{errors.phone}</div>}
              </div>
              <div>
                <Label htmlFor="address">Address</Label>
                <Input id="address" value={data.address} onChange={e => setData('address', e.target.value)} />
                {errors.address && <div className="text-red-500 text-xs mt-1">{errors.address}</div>}
              </div>
              <div>
                <Label htmlFor="job">Job</Label>
                <Input id="job" value={data.job} onChange={e => setData('job', e.target.value)} />
                {errors.job && <div className="text-red-500 text-xs mt-1">{errors.job}</div>}
              </div>
              <div>
                <Label htmlFor="role">Role</Label>
                <Select value={data.role} onValueChange={value => setData('role', value)}>
                  <SelectTrigger>
                    <SelectValue />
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
                <Input id="password" type="password" value={data.password} onChange={e => setData('password', e.target.value)} />
                {errors.password && <div className="text-red-500 text-xs mt-1">{errors.password}</div>}
              </div>
            </div>
            <div className="flex gap-4">
              <Button type="submit" disabled={processing}>{editingEmployee ? 'Update' : 'Create'} Employee</Button>
              <Button type="button" variant="outline" onClick={() => { reset(); setEditingEmployee(null); setShowForm(false); }}>Cancel</Button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="min-w-full bg-white dark:bg-gray-800 rounded shadow">
            <thead>
              <tr>
                <th className="px-4 py-2 dark:text-gray-200">Name</th>
                <th className="px-4 py-2 dark:text-gray-200">Phone</th>
                <th className="px-4 py-2 dark:text-gray-200">Address</th>
                <th className="px-4 py-2 dark:text-gray-200">Job</th>
                <th className="px-4 py-2 dark:text-gray-200">Role</th>
                <th className="px-4 py-2 dark:text-gray-200">Action</th>
              </tr>
            </thead>
            <tbody>
              {employees.map(employee => (
                <tr key={employee.id} className="border-t dark:border-gray-700">
                  <td className="px-4 py-2 dark:text-gray-100">{employee.name}</td>
                  <td className="px-4 py-2 dark:text-gray-100">{employee.phone || '-'}</td>
                  <td className="px-4 py-2 dark:text-gray-100">{employee.address || '-'}</td>
                  <td className="px-4 py-2 dark:text-gray-100">{employee.job || '-'}</td>
                  <td className="px-4 py-2 capitalize dark:text-gray-100">{employee.role}</td>
                  <td className="px-4 py-2 flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => handleEdit(employee)}>Edit</Button>
                    {/* You can add a delete button here if needed */}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppLayout>
  );
}
