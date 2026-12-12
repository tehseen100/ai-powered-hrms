
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

import DepartmentForm from './components/DepartmentForm'
import {
    createDepartment,
    getDepartmentById,
    updateDepartment,
} from './departmentService'

function DepartmentFormPage() {
    const { departmentId } = useParams()
    const navigate = useNavigate()

    const isEditing = Boolean(departmentId)

    const [department, setDepartment] = useState(null)
    const [loading, setLoading] = useState(isEditing)
    const [error, setError] = useState('')

    useEffect(() => {
        if (!isEditing) return

        const loadDepartment = async () => {
            try {
                const data = await getDepartmentById(departmentId)
                setDepartment(data)
            } catch (err) {
                setError(
                    err.response?.data?.detail ||
                    'Unable to load department.',
                )
            } finally {
                setLoading(false)
            }
        }

        loadDepartment()
    }, [departmentId, isEditing])

    const handleSubmit = async (payload) => {
        if (isEditing) {
            await updateDepartment(departmentId, payload)
        } else {
            await createDepartment(payload)
        }

        navigate('/departments', { replace: true })
    }

    if (loading) {
        return <p className="text-slate-500">Loading department...</p>
    }

    if (error) {
        return <p className="text-red-600">{error}</p>
    }

    return (
        <div>
            <Link
                to="/departments"
                className="mb-6 inline-flex items-center gap-2 text-sm text-slate-600 hover:text-blue-600"
            >
                <ArrowLeft size={18} />
                Back to Departments
            </Link>

            <div className="mb-8">
                <h1 className="text-2xl font-bold text-slate-800">
                    {isEditing ? 'Edit Department' : 'Add Department'}
                </h1>

                <p className="mt-2 text-sm text-slate-500">
                    Manage department information and status.
                </p>
            </div>

            <DepartmentForm
                initialData={department}
                onSubmit={handleSubmit}
                submitLabel={isEditing ? 'Save Changes' : 'Create Department'}
            />
        </div>
    )
}

export default DepartmentFormPage
