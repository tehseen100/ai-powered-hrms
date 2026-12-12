import { Link } from 'react-router-dom'
import {
    Users,
    Building2,
    BriefcaseBusiness,
    MessageSquareText,
    ShieldCheck,
    ArrowRight,
    Settings,
    LayoutDashboard,
} from 'lucide-react'

import DashboardHeader from './DashboardHeader'
import StatCard from './StatCard'

function ActionCard({ title, description, icon: Icon, to, color = 'blue' }) {
    const colors = {
        blue: 'bg-blue-50 text-blue-600 group-hover:border-blue-300',
        purple: 'bg-purple-50 text-purple-600 group-hover:border-purple-300',
        green: 'bg-green-50 text-green-600 group-hover:border-green-300',
        amber: 'bg-amber-50 text-amber-600 group-hover:border-amber-300',
    }

    return (
        <Link
            to={to}
            className={`group flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${colors[color]}`}
        >
            <div className="flex items-center gap-4">
                <div className={`rounded-xl p-3 ${colors[color].split(' ').slice(0, 2).join(' ')}`}>
                    <Icon size={23} />
                </div>

                <div>
                    <h3 className="font-semibold text-slate-800">
                        {title}
                    </h3>

                    <p className="mt-1 text-xs leading-5 text-slate-500">
                        {description}
                    </p>
                </div>
            </div>

            <ArrowRight
                size={19}
                className="shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-slate-700"
            />
        </Link>
    )
}

function AdminDashboard({ user, summary, isLoading, error }) {
    return (
        <div className="space-y-8">
            <DashboardHeader
                title="Admin Dashboard"
                description="Your organization's central administration workspace."
            />

            {/* Welcome Banner */}
            <section className="overflow-hidden rounded-2xl bg-gradient-to-r from-slate-800 to-slate-900 p-6 text-white shadow-sm sm:p-8">
                <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                    <div>
                        <div className="flex items-center gap-2 text-sm font-medium text-blue-200">
                            <ShieldCheck size={17} />
                            ADMINISTRATOR WORKSPACE
                        </div>

                        <h2 className="mt-3 text-2xl font-bold">
                            Welcome back, {user?.full_name || user?.email || 'Administrator'}!
                        </h2>

                        <p className="mt-2 max-w-xl text-sm leading-6 text-slate-300">
                            Manage your organization's people, departments,
                            designations, and HRMS resources from one place.
                        </p>
                    </div>

                    <div className="flex h-20 w-20 items-center justify-center self-start rounded-2xl bg-white/10 sm:self-center">
                        <LayoutDashboard size={40} />
                    </div>
                </div>
            </section>

            {/* Error */}
            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            {/* Organization Statistics */}
            <section>
                <div className="mb-4">
                    <h2 className="text-lg font-semibold text-slate-800">
                        Organization Overview
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        Current organizational statistics.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <StatCard
                        title="Total Employees"
                        value={summary?.total_employees}
                        description="Registered employee records"
                        icon={Users}
                        isLoading={isLoading}
                    />

                    <StatCard
                        title="Departments"
                        value={summary?.total_departments}
                        description="Registered organizational departments"
                        icon={Building2}
                        isLoading={isLoading}
                    />
                </div>
            </section>

            {/* Management Shortcuts */}
            <section>
                <div className="mb-4">
                    <h2 className="text-lg font-semibold text-slate-800">
                        Management Workspace
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        Quickly access your organization's management modules.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    <ActionCard
                        title="Employee Management"
                        description="Create, view, and manage employee records."
                        icon={Users}
                        to="/employees"
                        color="blue"
                    />

                    <ActionCard
                        title="Department Management"
                        description="Organize and manage company departments."
                        icon={Building2}
                        to="/departments"
                        color="purple"
                    />

                    <ActionCard
                        title="Designation Management"
                        description="Manage job titles and organizational positions."
                        icon={BriefcaseBusiness}
                        to="/designations"
                        color="green"
                    />

                    <ActionCard
                        title="AI HR Assistant"
                        description="Explore HR policy information through the AI assistant."
                        icon={MessageSquareText}
                        to="/hr-assistant"
                        color="amber"
                    />
                </div>
            </section>

            {/* Administration Information */}
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-start gap-4">
                    <div className="rounded-xl bg-slate-100 p-3 text-slate-600">
                        <Settings size={23} />
                    </div>

                    <div className="min-w-0 flex-1">
                        <h2 className="font-semibold text-slate-800">
                            Administration and Security
                        </h2>

                        <p className="mt-2 text-sm leading-6 text-slate-500">
                            Your administrator account provides access to
                            authorized organizational management functions.
                            Employee data and system operations remain
                            protected by backend role-based permissions.
                        </p>

                        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            <span className="rounded-full bg-green-50 px-3 py-1 font-medium text-green-700">
                                Authenticated
                            </span>

                            <span className="rounded-full bg-blue-50 px-3 py-1 font-medium text-blue-700">
                                Administrator
                            </span>
                        </div>

                        <p className="mt-4 border-t border-slate-100 pt-4 text-xs text-slate-400">
                            Signed in as {user?.email}
                        </p>
                    </div>
                </div>
            </section>
        </div>
    )
}

export default AdminDashboard
