
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

import { getDepartments } from '../departments/departmentService'
import {
    createDesignation,
    getDesignationById,
    updateDesignation,
} from './designationService'
import DesignationForm from './components/DesignationForm'

function getErrorMessage(err) {
    const detail = err.response?.data?.detail

    if (typeof detail === 'string') return detail

    if (Array.isArray(detail)) {
        return detail
            .map((item) => item.msg)
            .filter(Boolean)
            .join(', ')
    }

    return 'Something went wrong. Please try again.'
}

function DesignationFormPage() {
    const { designationId } = useParams()
    const navigate = useNavigate()

    const isEditing = Boolean(designationId)

    const [designation, setDesignation] = useState(null)
    const [departments, setDepartments] = useState([])
    const [isLoading, setIsLoading] = useState(isEditing)
    const [isSaving, setIsSaving] = useState(false)
    const [error, setError] = useState('')

    useEffect(() => {
        let isMounted = true

        const loadFormData = async () => {
            try {
                setIsLoading(true)
                setError('')

                const departmentRequest = getDepartments({
                    skip: 0,
                    limit: 100,
                })

                const requests = isEditing
                    ? [departmentRequest, getDesignationById(designationId)]
                    : [departmentRequest]

                const results = await Promise.all(requests)

                if (!isMounted) return

                setDepartments(results[0])

                if (isEditing) {
                    setDesignation(results[1])
                }
            } catch (err) {
                if (isMounted) {
                    setError(getErrorMessage(err))
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false)
                }
            }
        }

        loadFormData()

        return () => {
            isMounted = false
        }
    }, [designationId, isEditing])

    const handleSubmit = async (formData) => {
        try {
            setIsSaving(true)
            setError('')

            if (isEditing) {
                await updateDesignation(designationId, formData)
            } else {
                await createDesignation(formData)
            }

            navigate('/designations')
        } catch (err) {
            setError(getErrorMessage(err))
        } finally {
            setIsSaving(false)
        }
    }

    if (isLoading) {
        return (
            <div className="rounded-xl border border-gray-200 bg-white p-10 text-center text-sm text-gray-500">
                Loading form...
            </div>
        )
    }

    if (isEditing && !designation && !error) {
        return (
            <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
                Designation not found.
                <div className="mt-4">
                    <Link
                        to="/designations"
                        className="text-sm font-medium text-blue-600 hover:underline"
                    >
                        Back to designations
                    </Link>
                </div>
            </div>
        )
    }

    return (
        <div className="mx-auto max-w-2xl space-y-6">
            <div>
                <Link
                    to="/designations"
                    className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-blue-600"
                >
                    <ArrowLeft size={16} />
                    Back to designations
                </Link>

                <h1 className="text-2xl font-bold text-gray-900">
                    {isEditing ? 'Edit Designation' : 'Create Designation'}
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                    {isEditing
                        ? 'Update designation information and department.'
                        : 'Add a new job designation to a department.'}
                </p>
            </div>

            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            {departments.length === 0 ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
                    No departments are available. Create a department before adding a designation.
                </div>
            ) : (
                <DesignationForm
                    initialData={designation}
                    departments={departments}
                    onSubmit={handleSubmit}
                    isLoading={isSaving}
                />
            )}
        </div>
    )
}

export default DesignationFormPage
