
import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'

import { getDashboardSummary } from './dashboardService'

import AdminDashboard from './components/AdminDashboard'
import HRManagerDashboard from './components/HRManagerDashboard'
import EmployeeDashboard from './components/EmployeeDashboard'

function DashboardPage() {
    const { user, isLoading: isAuthLoading } = useAuth()

    const [summary, setSummary] = useState(null)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState('')

    // Normalize API role values:
    // Admin -> ADMIN
    // HR Manager -> HR_MANAGER
    // Employee -> EMPLOYEE
    const role = String(user?.role || '')
        .trim()
        .toUpperCase()
        .replace(/[\s-]+/g, '_')

    useEffect(() => {
        let isMounted = true

        const loadDashboard = async () => {
            if (!['ADMIN', 'HR_MANAGER'].includes(role)) {
                setIsLoading(false)
                return
            }

            try {
                setIsLoading(true)
                setError('')

                const data = await getDashboardSummary()

                if (isMounted) {
                    setSummary(data)
                }
            } catch (err) {
                if (isMounted) {
                    const detail = err.response?.data?.detail

                    setError(
                        typeof detail === 'string'
                            ? detail
                            : 'Unable to load dashboard statistics.',
                    )
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false)
                }
            }
        }

        loadDashboard()

        return () => {
            isMounted = false
        }
    }, [role])

    if (isAuthLoading) {
        return (
            <div className="flex min-h-64 items-center justify-center">
                <p className="text-sm text-slate-500">
                    Loading your account...
                </p>
            </div>
        )
    }

    if (!user) {
        return (
            <div className="rounded-xl border border-red-200 bg-red-50 p-6">
                <h2 className="font-semibold text-red-700">
                    Authentication required
                </h2>
                <p className="mt-2 text-sm text-red-600">
                    Please log in to access your dashboard.
                </p>
            </div>
        )
    }

    if (role === 'ADMIN') {
        return (
            <AdminDashboard
                user={user}
                summary={summary}
                isLoading={isLoading}
                error={error}
            />
        )
    }

    if (role === 'HR_MANAGER') {
        return (
            <HRManagerDashboard
                user={user}
                summary={summary}
                isLoading={isLoading}
                error={error}
            />
        )
    }

    if (role === 'EMPLOYEE') {
        return <EmployeeDashboard user={user} />
    }

    return (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6">
            <h2 className="font-semibold text-red-700">
                Dashboard unavailable
            </h2>
            <p className="mt-2 text-sm text-red-600">
                Your account does not have a recognized dashboard role.
            </p>
        </div>
    )
}

export default DashboardPage
