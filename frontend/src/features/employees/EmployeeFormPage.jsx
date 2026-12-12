
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

import EmployeeForm from './components/EmployeeForm'
import {
    createEmployee,
    getEmployeeById,
    updateEmployee,
} from './employeeService'

import { getDepartments } from '../departments/departmentService'
import { getDesignations } from '../designations/designationService'

function EmployeeFormPage() {
    const { employeeId } = useParams()
    const navigate = useNavigate()

    const isEditing = Boolean(employeeId)

    const [employee, setEmployee] = useState(null)
    const [departments, setDepartments] = useState([])
    const [designations, setDesignations] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const loadFormData = async () => {
            try {
                setLoading(true)
                setError('')

                const requests = [
                    getDepartments(),
                    getDesignations(),
                ]

                if (isEditing) {
                    requests.push(getEmployeeById(employeeId))
                }

                const results = await Promise.all(requests)

                setDepartments(results[0])
                setDesignations(results[1])

                if (isEditing) {
                    setEmployee(results[2])
                }
            } catch (err) {
                setError(
                    err.response?.data?.detail ||
                    'Unable to load employee form data.',
                )
            } finally {
                setLoading(false)
            }
        }

        loadFormData()
    }, [employeeId, isEditing])

    const handleSubmit = async (payload) => {
        if (isEditing) {
            await updateEmployee(employeeId, payload)
        } else {
            await createEmployee(payload)
        }

        navigate('/employees', { replace: true })
    }

    if (loading) {
        return <p className="text-slate-500">Loading form...</p>
    }

    if (error) {
        return (
            <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-red-700">
                {error}
            </div>
        )
    }

    return (
        <div>
            <Link
                to="/employees"
                className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600"
            >
                <ArrowLeft size={18} />
                Back to Employees
            </Link>

            <div className="mb-8">
                <h1 className="text-2xl font-bold text-slate-800">
                    {isEditing ? 'Edit Employee' : 'Add Employee'}
                </h1>

                <p className="mt-2 text-sm text-slate-500">
                    {isEditing
                        ? 'Update employee information.'
                        : 'Enter the information to register a new employee.'}
                </p>
            </div>

            <EmployeeForm
                initialData={employee}
                departments={departments}
                designations={designations}
                onSubmit={handleSubmit}
                submitLabel={isEditing ? 'Save Changes' : 'Create Employee'}
            />
        </div>
    )
}

export default EmployeeFormPage
