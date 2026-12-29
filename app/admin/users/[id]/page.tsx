'use client'

import { use } from 'react'
import {
  useUser,
  useUpdateUserVerification,
  useUpdateUserWhatsAppOptOut,
  useUpdateUserStatus,
} from '@/hooks/use-users'
import Link from 'next/link'
import {
  ArrowLeft,
  Mail,
  Phone,
  MessageCircle,
  Check,
  X,
  ShieldAlert,
} from 'lucide-react'

export default function UserDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const { data: user, isLoading, error } = useUser(id)
  const updateVerification = useUpdateUserVerification()
  const updateWhatsAppOptOut = useUpdateUserWhatsAppOptOut()
  const updateStatus = useUpdateUserStatus()

  const handleBlock = () => {
    if (
      confirm(
        'Bloquear a este usuario? No podrá iniciar sesión ni usar la plataforma hasta que se revierta esta acción.',
      )
    ) {
      updateStatus.mutate({ id, status: 'SUSPENDED' })
    }
  }

  const handleBan = () => {
    if (
      confirm(
        'Banear a este usuario de forma permanente? Es una acción más severa que bloquear y debería reservarse para infracciones graves.',
      )
    ) {
      updateStatus.mutate({ id, status: 'BANNED' })
    }
  }

  const handleReactivate = () => {
    if (
      confirm(
        'Reactivar a este usuario y devolverle el estado ACTIVE?',
      )
    ) {
      updateStatus.mutate({ id, status: 'ACTIVE' })
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600"></div>
      </div>
    )
  }

  if (error || !user) {
    return (
      <div className="rounded-lg bg-red-50 p-4 text-red-800">
        Error loading user. Please try again.
      </div>
    )
  }

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-green-100 text-green-800'
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800'
      case 'SUSPENDED':
        return 'bg-red-100 text-red-800'
      case 'BANNED':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div>
      <Link
        href="/admin/users"
        className="mb-4 inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Users
      </Link>

      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">
          {user.firstName} {user.lastName}
        </h1>
        <span
          className={`inline-flex rounded-full px-3 py-1 text-sm font-semibold ${getStatusBadgeColor(user.status)}`}
        >
          {user.status}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-lg bg-white p-6 shadow">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">
            Personal Information
          </h2>
          <div className="space-y-4">
            <div>
              <span className="text-sm text-gray-500">Email:</span>
              <p className="font-medium text-gray-900">{user.email}</p>
            </div>
            {user.phone && (
              <div>
                <span className="text-sm text-gray-500">Phone:</span>
                <p className="font-medium text-gray-900">{user.phone}</p>
              </div>
            )}
            <div>
              <span className="text-sm text-gray-500">User ID:</span>
              <p className="font-mono text-sm text-gray-600">{user.id}</p>
            </div>
          </div>
        </div>

        <div className="rounded-lg bg-white p-6 shadow">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">
            Verification (admin override)
          </h2>
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-gray-500" />
                <span className="text-sm text-gray-700">Email</span>
                {user.emailVerified === true ? (
                  <span className="inline-flex items-center gap-1 rounded bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">
                    <Check className="h-3 w-3" /> Verified
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                    <X className="h-3 w-3" /> Not verified
                  </span>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    updateVerification.mutate({ id, emailVerified: true })
                  }
                  disabled={
                    updateVerification.isPending || user.emailVerified === true
                  }
                  className="rounded bg-green-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-700 disabled:opacity-50"
                >
                  Mark verified
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateVerification.mutate({ id, emailVerified: false })
                  }
                  disabled={
                    updateVerification.isPending ||
                    user.emailVerified !== true
                  }
                  className="rounded bg-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-300 disabled:opacity-50"
                >
                  Mark unverified
                </button>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-gray-500" />
                <span className="text-sm text-gray-700">Phone</span>
                {user.phoneVerified === true ? (
                  <span className="inline-flex items-center gap-1 rounded bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">
                    <Check className="h-3 w-3" /> Verified
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                    <X className="h-3 w-3" /> Not verified
                  </span>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    updateVerification.mutate({ id, phoneVerified: true })
                  }
                  disabled={
                    updateVerification.isPending || user.phoneVerified === true
                  }
                  className="rounded bg-green-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-700 disabled:opacity-50"
                >
                  Mark verified
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateVerification.mutate({ id, phoneVerified: false })
                  }
                  disabled={
                    updateVerification.isPending ||
                    user.phoneVerified !== true
                  }
                  className="rounded bg-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-300 disabled:opacity-50"
                >
                  Mark unverified
                </button>
              </div>
            </div>
            {updateVerification.isError && (
              <p className="text-sm text-red-600">
                Error updating verification. Try again.
              </p>
            )}
          </div>
        </div>

        <div className="rounded-lg bg-white p-6 shadow">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">
            WhatsApp opt-out (admin override)
          </h2>
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MessageCircle className="h-4 w-4 text-gray-500" />
                <span className="text-sm text-gray-700">WhatsApp</span>
                {user.whatsappOptedOut === true ? (
                  <span className="inline-flex items-center gap-1 rounded bg-red-100 px-2 py-0.5 text-xs font-medium text-red-800">
                    <X className="h-3 w-3" /> Opted out
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">
                    <Check className="h-3 w-3" /> Opted in
                  </span>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (
                      confirm(
                        "Mark this user opted out of WhatsApp? They'll be blocked from creating/taking requests until this is reverted, and will receive an email explaining why.",
                      )
                    ) {
                      updateWhatsAppOptOut.mutate({ id, whatsappOptedOut: true })
                    }
                  }}
                  disabled={
                    updateWhatsAppOptOut.isPending ||
                    user.whatsappOptedOut === true
                  }
                  className="rounded bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50"
                >
                  Mark opt-out
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (
                      confirm(
                        "Revert this user's WhatsApp opt-out and allow them to create/take requests again?",
                      )
                    ) {
                      updateWhatsAppOptOut.mutate({
                        id,
                        whatsappOptedOut: false,
                      })
                    }
                  }}
                  disabled={
                    updateWhatsAppOptOut.isPending ||
                    user.whatsappOptedOut !== true
                  }
                  className="rounded bg-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-300 disabled:opacity-50"
                >
                  Revert opt-out
                </button>
              </div>
            </div>
            {user.whatsappOptedOut === true && user.whatsappOptedOutAt && (
              <p className="text-sm text-gray-500">
                Opted out on{' '}
                {new Date(user.whatsappOptedOutAt).toLocaleString()}
              </p>
            )}
            {updateWhatsAppOptOut.isError && (
              <p className="text-sm text-red-600">
                Error updating WhatsApp opt-out. Try again.
              </p>
            )}
          </div>
        </div>

        <div className="rounded-lg bg-white p-6 shadow">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">
            Account status
          </h2>
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-gray-500" />
              <span className="text-sm text-gray-700">Current status:</span>
              <span
                className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${getStatusBadgeColor(user.status)}`}
              >
                {user.status}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {user.status !== 'SUSPENDED' && (
                <button
                  type="button"
                  onClick={handleBlock}
                  disabled={updateStatus.isPending}
                  className="rounded bg-amber-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-700 disabled:opacity-50"
                >
                  Bloquear
                </button>
              )}
              {user.status !== 'BANNED' && (
                <button
                  type="button"
                  onClick={handleBan}
                  disabled={updateStatus.isPending}
                  className="rounded bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50"
                >
                  Banear
                </button>
              )}
              {(user.status === 'SUSPENDED' || user.status === 'BANNED') && (
                <button
                  type="button"
                  onClick={handleReactivate}
                  disabled={updateStatus.isPending}
                  className="rounded bg-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-300 disabled:opacity-50"
                >
                  Reactivar
                </button>
              )}
            </div>
            <p className="text-xs text-gray-500">
              Bloquear suspende la cuenta de forma reversible (estado
              SUSPENDED). Banear es una acción más severa pensada para
              infracciones graves (estado BANNED). Ambas se pueden revertir
              con &quot;Reactivar&quot;.
            </p>
            {updateStatus.isError && (
              <p className="text-sm text-red-600">
                Error updating user status. Try again.
              </p>
            )}
          </div>
        </div>

        <div className="rounded-lg bg-white p-6 shadow">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Profiles</h2>
          <div className="space-y-3">
            {user.hasClientProfile && (
              <span className="inline-block rounded bg-blue-100 px-3 py-1 text-sm font-medium text-blue-800">
                Client Profile
              </span>
            )}
            {user.hasProfessionalProfile &&
              (user.professionalId ? (
                <Link
                  href={`/admin/professionals/${user.professionalId}`}
                  className="inline-block rounded bg-purple-100 px-3 py-1 text-sm font-medium text-purple-800 hover:bg-purple-200 hover:underline"
                >
                  Professional Profile
                </Link>
              ) : (
                <span className="inline-block rounded bg-purple-100 px-3 py-1 text-sm font-medium text-purple-800">
                  Professional Profile
                </span>
              ))}
            {user.hasCompanyProfile &&
              (user.companyId ? (
                <Link
                  href={`/admin/companies/${user.companyId}`}
                  className="inline-block rounded bg-emerald-100 px-3 py-1 text-sm font-medium text-emerald-800 hover:bg-emerald-200 hover:underline"
                >
                  Company Profile
                </Link>
              ) : (
                <span className="inline-block rounded bg-emerald-100 px-3 py-1 text-sm font-medium text-emerald-800">
                  Company Profile
                </span>
              ))}
            {user.isAdmin && (
              <span className="inline-block rounded bg-red-100 px-3 py-1 text-sm font-medium text-red-800">
                Admin
              </span>
            )}
            {!user.hasClientProfile &&
              !user.hasProfessionalProfile &&
              !user.hasCompanyProfile &&
              !user.isAdmin && (
                <p className="text-sm text-gray-500">No profiles</p>
              )}
          </div>
        </div>

        <div className="rounded-lg bg-white p-6 shadow">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Dates</h2>
          <div className="space-y-3 text-sm">
            <div>
              <span className="text-gray-500">Created:</span>
              <p className="font-medium text-gray-900">
                {new Date(user.createdAt).toLocaleString()}
              </p>
            </div>
            <div>
              <span className="text-gray-500">Last Updated:</span>
              <p className="font-medium text-gray-900">
                {new Date(user.updatedAt).toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}


