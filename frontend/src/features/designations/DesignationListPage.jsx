
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, BriefcaseBusiness } from 'lucide-react'

import { useAuth } from '../auth/AuthContext'
import { getDepartments } from '../departments/departmentService'
import { getDesignations } from './designationService'
import DesignationTable from './components/DesignationTable'

function DesignationListPage() {
    const { user } = useAuth()

    const [designations, setDesignations] = useState([])
    const [departments, setDepartments] = useState([])
    const [searchTerm, setSearchTerm] = useState('')
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState('')

    const canEdit = user?.role === 'Admin'

    useEffect(() => {
        const loadData = async () => {
            try {
                setIsLoading(true)
                setError('')

                const [designationData, departmentData] = await Promise.all([
                    getDesignations({ skip: 0, limit: 100 }),
                    getDepartments({ skip: 0, limit: 100 }),
                ])

                setDesignations(designationData)
                setDepartments(departmentData)
            } catch (err) {
                setError(
                    err.response?.data?.detail || 'Failed to load designation data.',
                )
            } finally {
                setIsLoading(false)
            }
        }

        loadData()
    }, [])

    const filteredDesignations = useMemo(() => {
        const search = searchTerm.trim().toLowerCase()

        if (!search) return designations

        const departmentMap = new Map(
            departments.map((department) => [
                department.id,
                department.name,
            ]),
        )

        return designations.filter((designation) => {
            const departmentName =
                departmentMap.get(designation.department_id) ?? ''

            return (
                designation.name.toLowerCase().includes(search) ||
                departmentName.toLowerCase().includes(search)
            )
        })
    }, [designations, departments, searchTerm])

    return (
        <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        Designations
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Manage job positions across your departments.
                    </p>
                </div>

                {canEdit && (
                    <Link
                        to="/designations/new"
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-medium text-white hover:bg-blue-700"
                    >
                        <Plus size={18} />
                        Add Designation
                    </Link>
                )}
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-4">
                <div className="relative">
                    <Search
                        size={18}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(event) => setSearchTerm(event.target.value)}
                        placeholder="Search designation or department..."
                        className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                </div>
            </div>

            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {typeof error === 'string' ? error : 'Failed to load designation data.'}
                </div>
            )}

            {isLoading ? (
                <div className="rounded-xl border border-gray-200 bg-white p-10 text-center text-sm text-gray-500">
                    Loading designations...
                </div>
            ) : (
                <>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                        <BriefcaseBusiness size={17} />
                        {filteredDesignations.length} designation(s)
                    </div>

                    <DesignationTable
                        designations={filteredDesignations}
                        departments={departments}
                        canEdit={canEdit}
                    />
                </>
            )}
        </div>
    )
}

export default DesignationListPage
