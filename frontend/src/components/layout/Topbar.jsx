import { Bell, Menu } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../../features/auth/AuthContext'

const pageTitles = {
    '/dashboard': 'Dashboard',
    '/employees': 'Employees',
    '/departments': 'Departments',
    '/designations': 'Designations',
    '/attendance': 'Attendance',
    '/leaves': 'Leave Management',
    '/settings': 'Settings',
}

function Topbar() {
    const location = useLocation()
    const { user } = useAuth()

    // const pageTitle = pageTitles[location.pathname] || 'HRMS'
    const pageTitle =
        Object.entries(pageTitles)
            .sort(([a], [b]) => b.length - a.length)
            .find(([path]) =>
                location.pathname === path ||
                location.pathname.startsWith(`${path}/`)
            )?.[1] || 'HRMS'

    return (
        <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-8">
            <div>
                <h2 className="text-xl font-semibold text-slate-800">
                    {pageTitle}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                    Welcome back, {user?.role}
                </p>
            </div>

            <div className="flex items-center gap-5">
                <button
                    type="button"
                    className="relative rounded-full p-2 text-slate-500 transition hover:bg-slate-100"
                    aria-label="Notifications"
                    title="Notifications"
                >
                    <Bell size={21} />

                    <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-blue-600" />
                </button>

                <div className="flex items-center gap-3 border-l border-slate-200 pl-5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">
                        {user?.email?.charAt(0).toUpperCase()}
                    </div>

                    <div className="hidden sm:block">
                        <p className="max-w-48 truncate text-sm font-medium text-slate-800">
                            {user?.email}
                        </p>

                        <p className="text-xs text-slate-500">
                            {user?.role}
                        </p>
                    </div>
                </div>
            </div>
        </header>
    )
}

export default Topbar
