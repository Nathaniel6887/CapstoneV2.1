import React, { useState, useEffect } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head, useForm, usePage } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Edit, Save, X, User, Mail, Phone, MapPin, Briefcase, Calendar, Clock } from 'lucide-react';
import { useAppearance } from '@/hooks/use-appearance';
import axios from 'axios';

const breadcrumbs = [
  { title: 'Dashboard', href: '/user/dashboard' },
  { title: 'Profile', href: '/user/profile' },
];

export default function Profile() {
  // Automatically follow system appearance
  useAppearance();
  const { auth } = usePage().props as any;
  const user = auth?.user;
  const [isEditing, setIsEditing] = useState(false);

  // Audit log state
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(true);

  useEffect(() => {
    if (user?.id) {
      setLoadingLogs(true);
      axios.get(`/admin/settings/audit-logs?user_id=${user.id}`)
        .then(res => setAuditLogs(res.data.data || res.data))
        .finally(() => setLoadingLogs(false));
    }
  }, [user?.id]);

  const { data, setData, patch, errors, processing, recentlySuccessful } = useForm({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
    job: user?.job || '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    patch('/user/profile', {
      preserveScroll: true,
      onSuccess: () => {
        setIsEditing(false);
      },
    });
  };

  const handleCancel = () => {
    setData({
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      address: user?.address || '',
      job: user?.job || '',
    });
    setIsEditing(false);
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Profile" />
      <div className="p-2 sm:p-4 lg:p-8 space-y-4 sm:space-y-6 lg:space-y-8 bg-gray-50 dark:bg-gray-900 min-h-screen">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 sm:gap-0">
          <h1 className="text-xl sm:text-2xl font-bold dark:text-white">My Profile</h1>
          {!isEditing && (
            <Button onClick={() => setIsEditing(true)} variant="outline" className="flex items-center gap-2 text-sm sm:text-base">
              <Edit className="h-4 w-4" />
              Edit Profile
            </Button>
          )}
        </div>

        <Card className="max-w-4xl bg-white dark:bg-gray-800">
          <div className="p-3 sm:p-4 lg:p-6 space-y-4 sm:space-y-6">
            {/* Profile Header */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-2xl sm:text-3xl font-bold text-blue-600 dark:text-blue-300">
                  {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-xl sm:text-2xl font-semibold dark:text-white">{user?.name}</h2>
                <p className="text-gray-500 dark:text-gray-300 flex items-center gap-2 text-sm sm:text-base">
                  <Mail className="h-4 w-4" />
                  <span className="truncate">{user?.email}</span>
                </p>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <Badge variant="secondary" className="capitalize text-xs sm:text-sm">
                    {user?.role}
                  </Badge>
                  {user?.job && (
                    <Badge variant="outline" className="text-xs sm:text-sm">
                      <Briefcase className="h-3 w-3 mr-1" />
                      {user.job}
                    </Badge>
                  )}
                </div>
              </div>
            </div>

            {/* Profile Form/View */}
            {isEditing ? (
              <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                  <div>
                    <Label htmlFor="name" className="flex items-center gap-2 dark:text-white">
                      <User className="h-4 w-4" />
                      Full Name
                    </Label>
                    <Input
                      id="name"
                      value={data.name}
                      onChange={(e) => setData('name', e.target.value)}
                      className="mt-1"
                      required
                    />
                    {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
                  </div>

                  <div>
                    <Label htmlFor="email" className="flex items-center gap-2 dark:text-white">
                      <Mail className="h-4 w-4" />
                      Email Address
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={data.email}
                      onChange={(e) => setData('email', e.target.value)}
                      className="mt-1"
                      required
                    />
                    {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
                  </div>

                  <div>
                    <Label htmlFor="phone" className="flex items-center gap-2 dark:text-white">
                      <Phone className="h-4 w-4" />
                      Phone Number
                    </Label>
                    <Input
                      id="phone"
                      value={data.phone}
                      onChange={(e) => setData('phone', e.target.value)}
                      className="mt-1"
                      placeholder="Enter phone number"
                    />
                    {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
                  </div>

                  <div>
                    <Label htmlFor="job" className="flex items-center gap-2 dark:text-white">
                      <Briefcase className="h-4 w-4" />
                      Job Title
                    </Label>
                    <Input
                      id="job"
                      value={data.job}
                      onChange={(e) => setData('job', e.target.value)}
                      className="mt-1"
                      placeholder="Enter job title"
                    />
                    {errors.job && <p className="text-red-500 text-sm mt-1">{errors.job}</p>}
                  </div>

                  <div className="lg:col-span-2">
                    <Label htmlFor="address" className="flex items-center gap-2 dark:text-white">
                      <MapPin className="h-4 w-4" />
                      Address
                    </Label>
                    <Input
                      id="address"
                      value={data.address}
                      onChange={(e) => setData('address', e.target.value)}
                      className="mt-1"
                      placeholder="Enter address"
                    />
                    {errors.address && <p className="text-red-500 text-sm mt-1">{errors.address}</p>}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t dark:border-gray-700">
                  <Button type="submit" disabled={processing} className="flex items-center gap-2 text-sm sm:text-base">
                    <Save className="h-4 w-4" />
                    {processing ? 'Saving...' : 'Save Changes'}
                  </Button>
                  <Button type="button" variant="outline" onClick={handleCancel} className="flex items-center gap-2 text-sm sm:text-base">
                    <X className="h-4 w-4" />
                    Cancel
                  </Button>
                </div>

                {recentlySuccessful && (
                  <div className="text-green-600 text-sm font-medium">
                    Profile updated successfully!
                  </div>
                )}
              </form>
                          ) : (
              <div className="space-y-4 sm:space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                  <div>
                    <Label className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                      <User className="h-4 w-4" />
                      Full Name
                    </Label>
                    <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded border dark:border-gray-600 mt-1">
                      {user?.name || 'Not provided'}
                    </div>
                  </div>

                  <div>
                    <Label className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                      <Mail className="h-4 w-4" />
                      Email Address
                    </Label>
                    <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded border dark:border-gray-600 mt-1">
                      {user?.email}
                    </div>
                  </div>

                  <div>
                    <Label className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                      <Phone className="h-4 w-4" />
                      Phone Number
                    </Label>
                    <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded border dark:border-gray-600 mt-1">
                      {user?.phone || 'Not provided'}
                    </div>
                  </div>

                  <div>
                    <Label className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                      <Briefcase className="h-4 w-4" />
                      Job Title
                    </Label>
                    <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded border dark:border-gray-600 mt-1">
                      {user?.job || 'Not specified'}
                    </div>
                  </div>

                  <div className="lg:col-span-2">
                    <Label className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                      <MapPin className="h-4 w-4" />
                      Address
                    </Label>
                    <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded border dark:border-gray-600 mt-1">
                      {user?.address || 'Not provided'}
                    </div>
                  </div>
                </div>

                <div className="border-t dark:border-gray-700 pt-4 sm:pt-6">
                  <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4 flex items-center gap-2 dark:text-white">
                    <Calendar className="h-5 w-5" />
                    Account Information
                  </h3>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                    <div>
                      <Label className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                        <Calendar className="h-4 w-4" />
                        Member Since
                      </Label>
                      <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded border dark:border-gray-600 mt-1">
                        {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'Unknown'}
                      </div>
                    </div>

                    <div>
                      <Label className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                        <Clock className="h-4 w-4" />
                        Last Updated
                      </Label>
                      <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded border dark:border-gray-600 mt-1">
                        {user?.updated_at ? new Date(user.updated_at).toLocaleDateString() : 'Unknown'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* Audit Log Section */}
        <div className="border-t dark:border-gray-700 pt-4 sm:pt-6 mt-4 sm:mt-6 lg:mt-8">
          <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4 flex items-center gap-2 dark:text-white">
            Audit Log
          </h3>
          {loadingLogs ? (
            <div className="text-gray-500 dark:text-gray-300">Loading audit logs...</div>
          ) : auditLogs.length === 0 ? (
            <div className="text-gray-500 dark:text-gray-300">No recent activity found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th className="px-2 sm:px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Action</th>
                    <th className="px-2 sm:px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Module</th>
                    <th className="px-2 sm:px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Description</th>
                    <th className="px-2 sm:px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Date</th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {auditLogs.map(log => (
                    <tr key={log.id}>
                      <td className="px-2 sm:px-4 py-2 text-xs sm:text-sm">{log.action}</td>
                      <td className="px-2 sm:px-4 py-2 text-xs sm:text-sm">{log.module}</td>
                      <td className="px-2 sm:px-4 py-2 text-xs sm:text-sm">{log.description}</td>
                      <td className="px-2 sm:px-4 py-2 text-xs sm:text-sm text-gray-500 dark:text-gray-300">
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
    </AppLayout>
  );
} 