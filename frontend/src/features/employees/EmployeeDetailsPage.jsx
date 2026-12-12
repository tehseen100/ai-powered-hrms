import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil } from 'lucide-react'

import { useAuth } from '../auth/AuthContext'
import { getEmployeeById } from './employeeService'
import { getDepartments } from '../departments/departmentService'
import { getDesignations } from '../designations/designationService'

function EmployeeDetailsPage() {
    const { employeeId } = useParams()
    const { user } = useAuth()

    const [employee, setEmployee] = useState(null)
    const [departments, setDepartments] = useState([])
    const [designations, setDesignations] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const canEdit = ['Admin', 'HR Manager'].includes(user?.role)

    const backPath = user?.role === 'Employee'
        ? '/dashboard'
        : '/employees'

    const backLabel = user?.role === 'Employee'
        ? 'Back to Dashboard'
        : 'Back to Employees'

    useEffect(() => {
        const loadEmployee = async () => {
            try {
                setLoading(true)
                setError('')

                const [employeeData, departmentData, designationData] =
                    await Promise.all([
                        getEmployeeById(employeeId),
                        getDepartments(),
                        getDesignations(),
                    ])

                setEmployee(employeeData)
                setDepartments(departmentData)
                setDesignations(designationData)
            } catch (err) {
                setError(
                    err.response?.data?.detail ||
                    'Unable to load employee details.',
                )
            } finally {
                setLoading(false)
            }
        }

        loadEmployee()
    }, [employeeId])

    if (loading) {
        return <p className="text-slate-500">Loading employee details...</p>
    }

    if (error) {
        return (
            <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-red-700">
                {error}
            </div>
        )
    }

    const department = departments.find(
        (item) => item.id === employee.department_id,
    )

    const designation = designations.find(
        (item) => item.id === employee.designation_id,
    )

    const details = [
        ['Employee Number', employee.employee_number],
        ['First Name', employee.first_name],
        ['Last Name', employee.last_name],
        ['Email Address', employee.email],
        ['Phone Number', employee.phone || 'Not provided'],
        ['Hire Date', employee.hire_date],
        ['Employment Status', employee.employment_status],
        ['Department', department?.name || 'Unavailable'],
        ['Designation', designation?.name || 'Unavailable'],
    ]

    return (
        <div>
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <Link
                    to={backPath}
                    className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600"
                >
                    <ArrowLeft size={18} />
                    {backLabel}
                </Link>

                {canEdit && (
                    <Link
                        to={`/employees/${employee.id}/edit`}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
                    >
                        <Pencil size={17} />
                        Edit Employee
                    </Link>
                )}
            </div>

            <div className="mb-8">
                <h1 className="text-2xl font-bold text-slate-800">
                    {employee.first_name} {employee.last_name}
                </h1>

                <p className="mt-2 text-sm text-slate-500">
                    Employee Number: {employee.employee_number}
                </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="mb-6 text-lg font-semibold text-slate-800">
                    Employee Information
                </h2>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {details.map(([label, value]) => (
                        <div key={label}>
                            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                                {label}
                            </p>

                            <p className="mt-2 break-words text-sm font-medium text-slate-800">
                                {value}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

export default EmployeeDetailsPage
