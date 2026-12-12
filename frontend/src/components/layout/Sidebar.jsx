import { NavLink } from 'react-router-dom'
import {
    LayoutDashboard,
    Users,
    Building2,
    BriefcaseBusiness,
    // ClipboardList,
    LogOut,
    UserRound,
    // MessageSquareText,
    Bot
} from 'lucide-react'

import { useAuth } from '../../features/auth/AuthContext'

const navigation = [
    {
        title: 'Dashboard',
        path: '/dashboard',
        icon: LayoutDashboard,
        roles: ['Admin', 'HR Manager', 'Employee'],
    },
    {
        title: 'Employees',
        path: '/employees',
        icon: Users,
        roles: ['Admin', 'HR Manager'],
    },
    {
        title: 'Departments',
        path: '/departments',
        icon: Building2,
        roles: ['Admin', 'HR Manager'],
    },
    {
        title: 'Designations',
        path: '/designations',
        icon: BriefcaseBusiness,
        roles: ['Admin', 'HR Manager'],
    },
    // {
    //     title: 'Leave Management',
    //     path: '/leaves',
    //     icon: ClipboardList,
    //     roles: ['Admin', 'HR Manager'],
    // },
    {
        title: 'HR Assistant',
        path: '/hr-assistant',
        icon: Bot,
        roles: ['Admin', 'HR Manager', 'Employee'],
    },
]

function Sidebar() {
    const { user, logout } = useAuth()

    const filteredNavigation = navigation.filter((item) =>
        item.roles.includes(user?.role)
    )

    return (
        <aside className="flex h-screen w-64 shrink-0 flex-col bg-slate-900 text-white">
            {/* Brand */}
            <div className="border-b border-slate-700 px-6 py-6">
                <h1 className="text-2xl font-bold tracking-wide">
                    HRMS
                </h1>
                <p className="mt-1 text-xs text-slate-400">
                    Human Resource Management
                </p>
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-6">
                <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Main Menu
                </p>

                {filteredNavigation.map((item) => {
                    const Icon = item.icon

                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.path === '/dashboard'}
                            className={({ isActive }) =>
                                `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${isActive
                                    ? 'bg-blue-600 text-white'
                                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                                }`
                            }
                        >
                            <Icon size={19} />
                            <span>{item.title}</span>
                        </NavLink>
                    )
                })}
            </nav>

            {/* User Information */}
            <div className="border-t border-slate-700 p-4">
                <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-700">
                        <UserRound size={20} />
                    </div>

                    <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                            {user?.email}
                        </p>
                        <p className="text-xs text-slate-400">
                            {user?.role}
                        </p>
                    </div>
                </div>

                <button
                    onClick={logout}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-300 transition hover:bg-red-600 hover:text-white"
                >
                    <LogOut size={18} />
                    Logout
                </button>
            </div>
        </aside>
    )
}

export default Sidebar
