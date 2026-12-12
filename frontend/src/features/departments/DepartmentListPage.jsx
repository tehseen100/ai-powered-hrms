
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Building2 } from 'lucide-react'

import { useAuth } from '../auth/AuthContext'
import {
    getDepartments,
    updateDepartment,
} from './departmentService'

import DepartmentTable from './components/DepartmentTable'
import EmployeeSearch from '../employees/components/EmployeeSearch'

function DepartmentListPage() {
    const { user } = useAuth()

    const [departments, setDepartments] = useState([])
    const [search, setSearch] = useState('')
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const canEdit = user?.role === 'Admin'

    const fetchDepartments = async () => {
        try {
            setLoading(true)
            setError('')

            const data = await getDepartments({
                skip: 0,
                limit: 100,
            })

            setDepartments(data)
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                'Unable to load departments.',
            )
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchDepartments()
    }, [])

    const filteredDepartments = useMemo(() => {
        const query = search.trim().toLowerCase()

        return departments.filter((department) =>
            `${department.name} ${department.description || ''}`
                .toLowerCase()
                .includes(query),
        )
    }, [departments, search])

    const handleToggleStatus = async (department) => {
        const action = department.is_active ? 'deactivate' : 'activate'

        if (!window.confirm(`Are you sure you want to ${action} ${department.name}?`)) {
            return
        }

        try {
            await updateDepartment(department.id, {
                is_active: !department.is_active,
            })

            await fetchDepartments()
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                'Unable to update department status.',
            )
        }
    }

    return (
        <div>
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <div className="flex items-center gap-2">
                        <Building2 className="text-blue-600" size={25} />
                        <h1 className="text-2xl font-bold text-slate-800">
                            Departments
                        </h1>
                    </div>

                    <p className="mt-2 text-sm text-slate-500">
                        Manage organizational departments.
                    </p>
                </div>

                {canEdit && (
                    <Link
                        to="/departments/new"
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
                    >
                        <Plus size={18} />
                        Add Department
                    </Link>
                )}
            </div>

            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="rounded-lg border border-slate-200 bg-white px-4 py-3">
                    <p className="text-sm text-slate-500">Total departments</p>
                    <p className="mt-1 text-xl font-bold text-slate-800">
                        {filteredDepartments.length}
                    </p>
                </div>

                <EmployeeSearch value={search} onChange={setSearch} />
            </div>

            {loading && <p className="text-slate-500">Loading departments...</p>}

            {!loading && error && (
                <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
                    {error}
                </div>
            )}

            {!loading && !error && (
                <DepartmentTable
                    departments={filteredDepartments}
                    canEdit={canEdit}
                    onToggleStatus={handleToggleStatus}
                />
            )}
        </div>
    )
}

export default DepartmentListPage
