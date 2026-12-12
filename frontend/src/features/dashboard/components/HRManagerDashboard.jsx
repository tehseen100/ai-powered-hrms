
import { Link } from 'react-router-dom'
import {
    Users,
    Building2,
    BriefcaseBusiness,
    MessageSquareText,
    ClipboardList,
    ArrowRight,
    ShieldCheck,
    LayoutDashboard,
} from 'lucide-react'

import DashboardHeader from './DashboardHeader'
import StatCard from './StatCard'

function HRActionCard({ title, description, icon: Icon, to, color = 'blue' }) {
    const styles = {
        blue: {
            icon: 'bg-blue-50 text-blue-600',
            hover: 'hover:border-blue-300',
        },
        purple: {
            icon: 'bg-purple-50 text-purple-600',
            hover: 'hover:border-purple-300',
        },
        green: {
            icon: 'bg-green-50 text-green-600',
            hover: 'hover:border-green-300',
        },
        amber: {
            icon: 'bg-amber-50 text-amber-600',
            hover: 'hover:border-amber-300',
        },
    }

    const style = styles[color] || styles.blue

    return (
        <Link
            to={to}
            className={`group flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${style.hover}`}
        >
            <div className="flex items-center gap-4">
                <div className={`rounded-xl p-3 ${style.icon}`}>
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

function HRManagerDashboard({ user, summary, isLoading, error }) {
    return (
        <div className="space-y-8">
            <DashboardHeader
                title="HR Manager Dashboard"
                description="Your workspace for employee records and HR operations."
            />

            {/* Welcome Banner */}
            <section className="overflow-hidden rounded-2xl bg-gradient-to-r from-blue-800 to-indigo-900 p-6 text-white shadow-sm sm:p-8">
                <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                    <div>
                        <div className="flex items-center gap-2 text-sm font-medium text-blue-200">
                            <ClipboardList size={17} />
                            HUMAN RESOURCES WORKSPACE
                        </div>

                        <h2 className="mt-3 text-2xl font-bold">
                            Welcome back, {user?.full_name || user?.email || 'HR Manager'}!
                        </h2>

                        <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100">
                            Manage employee information, access organizational
                            records, and use the AI HR Assistant to explore
                            HR knowledge resources.
                        </p>
                    </div>

                    <div className="flex h-20 w-20 items-center justify-center self-start rounded-2xl bg-white/10 sm:self-center">
                        <LayoutDashboard size={40} />
                    </div>
                </div>
            </section>

            {/* Error Message */}
            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            {/* HR Statistics */}
            <section>
                <div className="mb-4">
                    <h2 className="text-lg font-semibold text-slate-800">
                        HR Overview
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        Current employee and organizational information.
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

            {/* HR Operations */}
            <section>
                <div className="mb-4">
                    <h2 className="text-lg font-semibold text-slate-800">
                        HR Operations
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        Access the tools available for your HR responsibilities.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    <HRActionCard
                        title="Employee Management"
                        description="View and manage employee records and information."
                        icon={Users}
                        to="/employees"
                        color="blue"
                    />

                    <HRActionCard
                        title="Department Directory"
                        description="View departments and their organizational structure."
                        icon={Building2}
                        to="/departments"
                        color="purple"
                    />

                    <HRActionCard
                        title="Designation Directory"
                        description="Explore job titles and organizational positions."
                        icon={BriefcaseBusiness}
                        to="/designations"
                        color="green"
                    />

                    <HRActionCard
                        title="AI HR Assistant"
                        description="Ask questions about available HR policies and guidance."
                        icon={MessageSquareText}
                        to="/hr-assistant"
                        color="amber"
                    />
                </div>
            </section>

            {/* HR Responsibilities */}
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-start gap-4">
                    <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                        <ShieldCheck size={23} />
                    </div>

                    <div className="min-w-0 flex-1">
                        <h2 className="font-semibold text-slate-800">
                            HR Access and Responsibilities
                        </h2>

                        <p className="mt-2 text-sm leading-6 text-slate-500">
                            Your HR Manager account provides access to
                            authorized employee management operations and
                            organizational information. Access restrictions
                            are enforced by the backend according to your role.
                        </p>

                        <div className="mt-4 flex flex-wrap gap-2 text-xs">
                            <span className="rounded-full bg-green-50 px-3 py-1 font-medium text-green-700">
                                Authenticated
                            </span>

                            <span className="rounded-full bg-blue-50 px-3 py-1 font-medium text-blue-700">
                                HR Manager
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

export default HRManagerDashboard
