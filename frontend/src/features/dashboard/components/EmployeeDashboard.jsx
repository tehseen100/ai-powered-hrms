import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
    UserRound,
    Mail,
    Phone,
    BriefcaseBusiness,
    Building2,
    CalendarDays,
    Hash,
    ShieldCheck,
    MessageSquareText,
    UserCircle,
    Clock3,
    ArrowRight,
} from 'lucide-react'

import { getEmployees } from '../../employees/employeeService'
import { getDepartments } from '../../departments/departmentService'
import { getDesignations } from '../../designations/designationService'

import DashboardHeader from './DashboardHeader'

function formatDate(value) {
    if (!value) return 'Not available'

    const date = new Date(`${value}`.slice(0, 10) + 'T00:00:00')

    if (Number.isNaN(date.getTime())) return 'Not available'

    return new Intl.DateTimeFormat('en', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(date)
}

function calculateServiceDuration(hireDate) {
    if (!hireDate) return 'Not available'

    const start = new Date(`${hireDate}`.slice(0, 10) + 'T00:00:00')
    const today = new Date()

    if (Number.isNaN(start.getTime()) || start > today) {
        return 'Not available'
    }

    let years = today.getFullYear() - start.getFullYear()
    let months = today.getMonth() - start.getMonth()

    if (today.getDate() < start.getDate()) {
        months--
    }

    if (months < 0) {
        years--
        months += 12
    }

    if (years === 0 && months === 0) {
        return 'Less than a month'
    }

    const yearText = years > 0
        ? `${years} ${years === 1 ? 'year' : 'years'}`
        : ''

    const monthText = months > 0
        ? `${months} ${months === 1 ? 'month' : 'months'}`
        : ''

    return [yearText, monthText].filter(Boolean).join(', ')
}

function findRelationshipName(items, id, possibleFields) {
    if (!Array.isArray(items) || !id) return 'Not available'

    const item = items.find((entry) => entry.id === id)

    if (!item) return 'Not available'

    for (const field of possibleFields) {
        if (item[field]) return item[field]
    }

    return 'Not available'
}

function DetailItem({ label, value, icon: Icon }) {
    return (
        <div className="flex items-start gap-3">
            <div className="rounded-lg bg-slate-100 p-2 text-slate-500">
                <Icon size={18} />
            </div>

            <div className="min-w-0">
                <p className="text-xs font-medium text-slate-400">
                    {label}
                </p>

                <p className="mt-1 break-words text-sm font-medium text-slate-700">
                    {value || 'Not available'}
                </p>
            </div>
        </div>
    )
}

function EmployeeDashboard({ user }) {
    const [employee, setEmployee] = useState(null)
    const [departments, setDepartments] = useState([])
    const [designations, setDesignations] = useState([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        let isMounted = true

        const loadEmployeeDashboard = async () => {
            try {
                setIsLoading(true)
                setError('')

                const employeeResult = await getEmployees({ limit: 1 })

                if (!Array.isArray(employeeResult) || !employeeResult[0]) {
                    throw new Error(
                        'Your account is not linked to an employee record.',
                    )
                }

                if (!isMounted) return

                setEmployee(employeeResult[0])

                const [departmentResult, designationResult] =
                    await Promise.allSettled([
                        getDepartments(),
                        getDesignations(),
                    ])

                if (!isMounted) return

                if (departmentResult.status === 'fulfilled') {
                    setDepartments(
                        Array.isArray(departmentResult.value)
                            ? departmentResult.value
                            : [],
                    )
                }

                if (designationResult.status === 'fulfilled') {
                    setDesignations(
                        Array.isArray(designationResult.value)
                            ? designationResult.value
                            : [],
                    )
                }
            } catch (err) {
                if (isMounted) {
                    const detail = err.response?.data?.detail

                    setError(
                        typeof detail === 'string'
                            ? detail
                            : err.message ||
                            'Unable to load your employee profile.',
                    )
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false)
                }
            }
        }

        loadEmployeeDashboard()

        return () => {
            isMounted = false
        }
    }, [])

    if (isLoading) {
        return (
            <div className="flex min-h-64 items-center justify-center">
                <p className="text-sm text-slate-500">
                    Loading your employee workspace...
                </p>
            </div>
        )
    }

    if (error || !employee) {
        return (
            <div className="rounded-xl border border-red-200 bg-red-50 p-6">
                <h2 className="font-semibold text-red-700">
                    Unable to load employee dashboard
                </h2>

                <p className="mt-2 text-sm text-red-600">
                    {error || 'Your employee profile could not be found.'}
                </p>
            </div>
        )
    }

    const fullName = [
        employee.first_name,
        employee.last_name,
    ].filter(Boolean).join(' ')

    const departmentName = findRelationshipName(
        departments,
        employee.department_id,
        ['name', 'department_name'],
    )

    const designationName = findRelationshipName(
        designations,
        employee.designation_id,
        ['name', 'title', 'designation_name'],
    )

    const employmentStatus = employee.employment_status || 'Not available'

    const statusStyles = employmentStatus.toLowerCase() === 'active'
        ? 'bg-green-50 text-green-700'
        : 'bg-slate-100 text-slate-600'

    return (
        <div className="space-y-8">
            <DashboardHeader
                title={`Welcome, ${employee.first_name}!`}
                description="Your personal employee workspace."
            />

            {/* Employee Welcome Card */}
            <section className="overflow-hidden rounded-2xl bg-gradient-to-r from-blue-700 to-indigo-700 p-6 text-white shadow-sm sm:p-8">
                <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                    <div>
                        <p className="text-sm font-medium text-blue-100">
                            EMPLOYEE SELF-SERVICE PORTAL
                        </p>

                        <h2 className="mt-3 text-2xl font-bold">
                            {fullName}
                        </h2>

                        <p className="mt-2 text-sm text-blue-100">
                            {designationName} · {departmentName}
                        </p>

                        <div className="mt-5 flex flex-wrap items-center gap-3">
                            <span className="rounded-full bg-white/15 px-3 py-1 text-xs">
                                Employee ID: {employee.employee_number}
                            </span>

                            <span className="rounded-full bg-white/15 px-3 py-1 text-xs">
                                {employmentStatus}
                            </span>
                        </div>
                    </div>

                    <div className="flex h-20 w-20 items-center justify-center self-start rounded-2xl bg-white/15 sm:self-center">
                        <UserRound size={42} />
                    </div>
                </div>
            </section>

            {/* Employment Overview */}
            <section>
                <div className="mb-4">
                    <h2 className="text-lg font-semibold text-slate-800">
                        My Employment Overview
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        A summary of your employment information.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                                <BriefcaseBusiness size={20} />
                            </div>

                            <p className="text-sm text-slate-500">
                                Designation
                            </p>
                        </div>

                        <p className="mt-4 font-semibold text-slate-800">
                            {designationName}
                        </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="rounded-lg bg-purple-50 p-2 text-purple-600">
                                <Building2 size={20} />
                            </div>

                            <p className="text-sm text-slate-500">
                                Department
                            </p>
                        </div>

                        <p className="mt-4 font-semibold text-slate-800">
                            {departmentName}
                        </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="rounded-lg bg-amber-50 p-2 text-amber-600">
                                <CalendarDays size={20} />
                            </div>

                            <p className="text-sm text-slate-500">
                                Joining Date
                            </p>
                        </div>

                        <p className="mt-4 font-semibold text-slate-800">
                            {formatDate(employee.hire_date)}
                        </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="rounded-lg bg-green-50 p-2 text-green-600">
                                <Clock3 size={20} />
                            </div>

                            <p className="text-sm text-slate-500">
                                Length of Service
                            </p>
                        </div>

                        <p className="mt-4 font-semibold text-slate-800">
                            {calculateServiceDuration(employee.hire_date)}
                        </p>
                    </div>
                </div>
            </section>

            {/* Personal and Employment Details */}
            <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="mb-6 flex items-center gap-3">
                        <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                            <UserCircle size={22} />
                        </div>

                        <div>
                            <h2 className="font-semibold text-slate-800">
                                Personal Information
                            </h2>

                            <p className="text-xs text-slate-500">
                                Your registered employee information.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                        <DetailItem
                            label="First Name"
                            value={employee.first_name}
                            icon={UserRound}
                        />

                        <DetailItem
                            label="Last Name"
                            value={employee.last_name}
                            icon={UserRound}
                        />

                        <DetailItem
                            label="Email Address"
                            value={employee.email}
                            icon={Mail}
                        />

                        <DetailItem
                            label="Phone Number"
                            value={employee.phone}
                            icon={Phone}
                        />
                    </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="mb-6 flex items-center gap-3">
                        <div className="rounded-lg bg-purple-50 p-2 text-purple-600">
                            <BriefcaseBusiness size={22} />
                        </div>

                        <div>
                            <h2 className="font-semibold text-slate-800">
                                Employment Information
                            </h2>

                            <p className="text-xs text-slate-500">
                                Your organizational and employment details.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                        <DetailItem
                            label="Employee Number"
                            value={employee.employee_number}
                            icon={Hash}
                        />

                        <DetailItem
                            label="Department"
                            value={departmentName}
                            icon={Building2}
                        />

                        <DetailItem
                            label="Designation"
                            value={designationName}
                            icon={BriefcaseBusiness}
                        />

                        <div className="flex items-start gap-3">
                            <div className="rounded-lg bg-slate-100 p-2 text-slate-500">
                                <ShieldCheck size={18} />
                            </div>

                            <div>
                                <p className="text-xs font-medium text-slate-400">
                                    Employment Status
                                </p>

                                <span className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-medium capitalize ${statusStyles}`}>
                                    {employmentStatus}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Workplace */}
            <section>
                <div className="mb-4">
                    <h2 className="text-lg font-semibold text-slate-800">
                        My Workplace
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        Access your employee services and HR support.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Link
                        to={`/employees/${employee.id}`}
                        className="group flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow-md"
                    >
                        <div className="flex items-center gap-4">
                            <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
                                <UserRound size={23} />
                            </div>

                            <div>
                                <h3 className="font-semibold text-slate-800">
                                    My Employee Profile
                                </h3>

                                <p className="mt-1 text-xs text-slate-500">
                                    View your employee record.
                                </p>
                            </div>
                        </div>

                        <ArrowRight
                            size={19}
                            className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-blue-600"
                        />
                    </Link>

                    <Link
                        to="/hr-assistant"
                        className="group flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-purple-300 hover:shadow-md"
                    >
                        <div className="flex items-center gap-4">
                            <div className="rounded-lg bg-purple-50 p-3 text-purple-600">
                                <MessageSquareText size={23} />
                            </div>

                            <div>
                                <h3 className="font-semibold text-slate-800">
                                    AI HR Assistant
                                </h3>

                                <p className="mt-1 text-xs text-slate-500">
                                    Ask questions about HR policies and procedures.
                                </p>
                            </div>
                        </div>

                        <ArrowRight
                            size={19}
                            className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-purple-600"
                        />
                    </Link>
                </div>
            </section>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                <div className="flex items-start gap-3">
                    <ShieldCheck size={20} className="mt-0.5 text-slate-500" />

                    <div>
                        <h3 className="text-sm font-semibold text-slate-700">
                            Your information and privacy
                        </h3>

                        <p className="mt-1 text-xs leading-5 text-slate-500">
                            Your employee dashboard displays information
                            associated with your authenticated account.
                            Access to employee records is controlled by
                            your HRMS permissions.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default EmployeeDashboard
