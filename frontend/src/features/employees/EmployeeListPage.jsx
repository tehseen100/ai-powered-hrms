import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Users } from 'lucide-react'

import { useAuth } from '../auth/AuthContext'
import { getEmployees } from './employeeService'
import EmployeeSearch from './components/EmployeeSearch'
import EmployeeTable from './components/EmployeeTable'

function EmployeeListPage() {
    const { user } = useAuth()

    const [employees, setEmployees] = useState([])
    const [search, setSearch] = useState('')
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const canEdit = ['Admin', 'HR Manager'].includes(user?.role)

    useEffect(() => {
        const fetchEmployees = async () => {
            try {
                setLoading(true)
                setError('')

                const data = await getEmployees({
                    skip: 0,
                    limit: 100,
                })

                setEmployees(data)
            } catch (err) {
                setError(
                    err.response?.data?.detail ||
                    'Unable to load employees. Please try again.',
                )
            } finally {
                setLoading(false)
            }
        }

        fetchEmployees()
    }, [])

    const filteredEmployees = useMemo(() => {
        const query = search.trim().toLowerCase()

        if (!query) {
            return employees
        }

        return employees.filter((employee) => {
            const searchableText = [
                employee.first_name,
                employee.last_name,
                employee.email,
                employee.employee_number,
            ]
                .join(' ')
                .toLowerCase()

            return searchableText.includes(query)
        })
    }, [employees, search])

    return (
        <div>
            {/* Page heading */}
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <div className="flex items-center gap-2">
                        <Users className="text-blue-600" size={25} />

                        <h1 className="text-2xl font-bold text-slate-800">
                            Employee Directory
                        </h1>
                    </div>

                    <p className="mt-2 text-sm text-slate-500">
                        Manage and view employee records.
                    </p>
                </div>

                {canEdit && (
                    <Link
                        to="/employees/new"
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
                    >
                        <Plus size={18} />
                        Add Employee
                    </Link>
                )}
            </div>

            {/* Employee count and search */}
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="rounded-lg border border-slate-200 bg-white px-4 py-3">
                    <p className="text-sm text-slate-500">
                        Employees displayed
                    </p>

                    <p className="mt-1 text-xl font-bold text-slate-800">
                        {filteredEmployees.length}
                    </p>
                </div>

                <EmployeeSearch
                    value={search}
                    onChange={setSearch}
                />
            </div>

            {/* Loading */}
            {loading && (
                <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-slate-500">
                    Loading employees...
                </div>
            )}

            {/* Error */}
            {!loading && error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
                    {error}
                </div>
            )}

            {/* Employee table */}
            {!loading && !error && (
                <EmployeeTable
                    employees={filteredEmployees}
                    canEdit={canEdit}
                />
            )}
        </div>
    )
}

export default EmployeeListPage
