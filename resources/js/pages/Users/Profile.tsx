import React, { useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head, useForm, usePage, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Edit, Save, X, User, Mail, Phone, MapPin, Briefcase, Calendar, Clock, CheckCircle2 } from 'lucide-react';
import { useAppearance } from '@/hooks/use-appearance';
import { Transition } from '@headlessui/react';
 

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
      preserveState: true,
      only: [],
      onSuccess: () => {
        setIsEditing(false);
        // Reload only auth data to get updated user info without navigating
        router.reload({ only: ['auth'] });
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
      <div className="space-y-6 p-4 lg:p-6">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold">My Profile</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage your personal information and account details</p>
          </div>
          {!isEditing && (
            <Button onClick={() => setIsEditing(true)} variant="outline" className="gap-2">
              <Edit className="h-4 w-4" />
              Edit Profile
            </Button>
          )}
        </div>

        <Card className="shadow-sm">
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                <span className="text-2xl font-bold text-primary">
                  {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              </div>
              <div className="flex-1">
                <CardTitle className="text-xl">{user?.name}</CardTitle>
                <CardDescription className="flex items-center gap-2 mt-1">
                  <Mail className="h-4 w-4" />
                  {user?.email}
                </CardDescription>
                <div className="flex items-center gap-2 mt-2">
                  <Badge variant="secondary" className="capitalize">{user?.role}</Badge>
                  {user?.job && (
                    <Badge variant="outline" className="gap-1">
                      <Briefcase className="h-3 w-3" />
                      {user.job}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {isEditing ? (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="flex items-center gap-2 text-sm font-medium">
                      <User className="h-4 w-4 text-muted-foreground" />
                      Full Name
                    </Label>
                    <Input
                      id="name"
                      value={data.name}
                      onChange={(e) => setData('name', e.target.value)}
                      className="h-11"
                      required
                    />
                    {errors.name && <p className="text-sm text-destructive mt-1">{errors.name}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email" className="flex items-center gap-2 text-sm font-medium">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      Email Address
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={data.email}
                      onChange={(e) => setData('email', e.target.value)}
                      className="h-11"
                      required
                    />
                    {errors.email && <p className="text-sm text-destructive mt-1">{errors.email}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone" className="flex items-center gap-2 text-sm font-medium">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      Phone Number
                    </Label>
                    <Input
                      id="phone"
                      value={data.phone}
                      onChange={(e) => setData('phone', e.target.value)}
                      className="h-11"
                      placeholder="Enter phone number"
                    />
                    {errors.phone && <p className="text-sm text-destructive mt-1">{errors.phone}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="job" className="flex items-center gap-2 text-sm font-medium">
                      <Briefcase className="h-4 w-4 text-muted-foreground" />
                      Job Title
                    </Label>
                    <Input
                      id="job"
                      value={data.job}
                      onChange={(e) => setData('job', e.target.value)}
                      className="h-11"
                      placeholder="Enter job title"
                    />
                    {errors.job && <p className="text-sm text-destructive mt-1">{errors.job}</p>}
                  </div>

                  <div className="lg:col-span-2 space-y-2">
                    <Label htmlFor="address" className="flex items-center gap-2 text-sm font-medium">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      Address
                    </Label>
                    <Input
                      id="address"
                      value={data.address}
                      onChange={(e) => setData('address', e.target.value)}
                      className="h-11"
                      placeholder="Enter address"
                    />
                    {errors.address && <p className="text-sm text-destructive mt-1">{errors.address}</p>}
                  </div>
                </div>

                <div className="flex items-center gap-4 pt-4 border-t">
                  <Button type="submit" disabled={processing} size="lg" className="gap-2">
                    <Save className="h-4 w-4" />
                    {processing ? 'Saving...' : 'Save Changes'}
                  </Button>
                  <Button type="button" variant="outline" onClick={handleCancel} size="lg" className="gap-2">
                    <X className="h-4 w-4" />
                    Cancel
                  </Button>

                  <Transition
                    show={recentlySuccessful}
                    enter="transition ease-in-out duration-300"
                    enterFrom="opacity-0 translate-x-2"
                    enterTo="opacity-100 translate-x-0"
                    leave="transition ease-in-out duration-300"
                    leaveFrom="opacity-100 translate-x-0"
                    leaveTo="opacity-0 translate-x-2"
                  >
                    <div className="flex items-center gap-2 rounded-md bg-green-50 px-3 py-1.5 dark:bg-green-900/20">
                      <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                      <p className="text-sm font-medium text-green-700 dark:text-green-300">
                        Profile updated successfully!
                      </p>
                    </div>
                  </Transition>
                </div>
              </form>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                      <User className="h-4 w-4" />
                      Full Name
                    </Label>
                    <div className="p-3 bg-muted/50 rounded-lg border">
                      <p className="font-medium">{user?.name || 'Not provided'}</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                      <Mail className="h-4 w-4" />
                      Email Address
                    </Label>
                    <div className="p-3 bg-muted/50 rounded-lg border">
                      <p className="font-medium">{user?.email}</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                      <Phone className="h-4 w-4" />
                      Phone Number
                    </Label>
                    <div className="p-3 bg-muted/50 rounded-lg border">
                      <p className="font-medium">{user?.phone || 'Not provided'}</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                      <Briefcase className="h-4 w-4" />
                      Job Title
                    </Label>
                    <div className="p-3 bg-muted/50 rounded-lg border">
                      <p className="font-medium">{user?.job || 'Not specified'}</p>
                    </div>
                  </div>

                  <div className="lg:col-span-2 space-y-2">
                    <Label className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      Address
                    </Label>
                    <div className="p-3 bg-muted/50 rounded-lg border">
                      <p className="font-medium">{user?.address || 'Not provided'}</p>
                    </div>
                  </div>
                </div>

                <div className="border-t pt-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Calendar className="h-5 w-5 text-primary" />
                    <h3 className="text-lg font-semibold">Account Information</h3>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        Member Since
                      </Label>
                      <div className="p-3 bg-muted/50 rounded-lg border">
                        <p className="font-medium">{user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'Unknown'}</p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        Last Updated
                      </Label>
                      <div className="p-3 bg-muted/50 rounded-lg border">
                        <p className="font-medium">{user?.updated_at ? new Date(user.updated_at).toLocaleDateString() : 'Unknown'}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
} 