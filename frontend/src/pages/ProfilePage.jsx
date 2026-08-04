import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAuth } from '../context/AuthContext'
import axiosClient from '../api/axiosClient'
import Card from '../components/ui/Card'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import { User, Phone, Mail, Lock, ShieldCheck, Key } from 'lucide-react'
import toast from 'react-hot-toast'

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().optional().or(z.literal('')),
})

const passwordSchema = z.object({
  current_password: z.string().min(1, 'Current password is required'),
  new_password: z.string().min(8, 'New password must be at least 8 characters'),
})

const ProfilePage = () => {
  const { user, updateUserProfile } = useAuth()
  const [profileLoading, setProfileLoading] = useState(false)
  const [passwordLoading, setPasswordLoading] = useState(false)

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone || '',
    },
  })

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPasswordForm,
    formState: { errors: passwordErrors },
  } = useForm({
    resolver: zodResolver(passwordSchema),
  })

  const onUpdateProfile = async (data) => {
    setProfileLoading(true)
    try {
      const res = await axiosClient.put('/auth/profile', data)
      updateUserProfile(res.data.data.user)
      toast.success('Profile updated successfully!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile')
    } finally {
      setProfileLoading(false)
    }
  }

  const onChangePassword = async (data) => {
    setPasswordLoading(true)
    try {
      await axiosClient.put('/auth/change-password', data)
      toast.success('Password changed successfully!')
      resetPasswordForm()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password')
    } finally {
      setPasswordLoading(false)
    }
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight">Account & Profile Settings</h1>
        <p className="text-sm text-zinc-400">Manage personal info, contact details, and security credentials</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Profile Info Form */}
        <Card title="Personal Information" subtitle="Update your profile details" hover={false}>
          <form onSubmit={handleProfileSubmit(onUpdateProfile)} className="space-y-4">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-zinc-900/60 border border-zinc-800">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl gradient-bg text-base font-bold text-white">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-semibold text-white">{user?.name}</p>
                <p className="text-xs text-zinc-400 truncate">{user?.email}</p>
              </div>
            </div>

            <Input
              label="Full Name"
              icon={User}
              error={profileErrors.name?.message}
              {...registerProfile('name')}
            />

            <Input
              label="Email Address (Immutable)"
              type="email"
              disabled
              value={user?.email || ''}
              icon={Mail}
            />

            <Input
              label="Phone Number"
              icon={Phone}
              placeholder="+919876543210"
              error={profileErrors.phone?.message}
              {...registerProfile('phone')}
            />

            <div className="pt-2">
              <Button type="submit" variant="gradient" className="w-full" loading={profileLoading}>
                Save Profile Changes
              </Button>
            </div>
          </form>
        </Card>

        {/* Change Password Form */}
        <Card title="Security Credentials" subtitle="Update account password" hover={false}>
          <form onSubmit={handlePasswordSubmit(onChangePassword)} className="space-y-4">
            <Input
              label="Current Password"
              type="password"
              placeholder="••••••••"
              icon={Lock}
              error={passwordErrors.current_password?.message}
              {...registerPassword('current_password')}
            />

            <Input
              label="New Password"
              type="password"
              placeholder="Minimum 8 characters"
              icon={Key}
              error={passwordErrors.new_password?.message}
              {...registerPassword('new_password')}
            />

            <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-3 space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
                <ShieldCheck className="h-4 w-4" />
                <span>Session Security</span>
              </div>
              <p className="text-[11px] text-zinc-400">
                Changing your password revokes all active session refresh tokens across all devices.
              </p>
            </div>

            <div className="pt-2">
              <Button type="submit" variant="secondary" className="w-full text-zinc-100" loading={passwordLoading}>
                Update Password
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  )
}

export default ProfilePage
