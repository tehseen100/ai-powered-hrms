
import { useEffect, useState } from 'react'

function DesignationForm({
    initialData = null,
    departments = [],
    onSubmit,
    isLoading = false,
    error = '',
}) {
    const [name, setName] = useState('')
    const [departmentId, setDepartmentId] = useState('')

    useEffect(() => {
        setName(initialData?.name ?? '')
        setDepartmentId(initialData?.department_id ?? '')
    }, [initialData])

    const handleSubmit = (event) => {
        event.preventDefault()

        onSubmit({
            name: name.trim(),
            department_id: departmentId,
        })
    }

    const isEditing = Boolean(initialData)

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-6 rounded-xl border border-gray-200 bg-white p-6"
        >
            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            <div>
                <label
                    htmlFor="designation-name"
                    className="mb-2 block text-sm font-medium text-gray-700"
                >
                    Designation Name
                </label>

                <input
                    id="designation-name"
                    type="text"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="e.g. Software Engineer"
                    required
                    minLength={1}
                    maxLength={100}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
            </div>

            <div>
                <label
                    htmlFor="designation-department"
                    className="mb-2 block text-sm font-medium text-gray-700"
                >
                    Department
                </label>

                <select
                    id="designation-department"
                    value={departmentId}
                    onChange={(event) => setDepartmentId(event.target.value)}
                    required
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                    <option value="">Select a department</option>

                    {departments.map((department) => (
                        <option key={department.id} value={department.id}>
                            {department.name}
                            {!department.is_active ? ' (Inactive)' : ''}
                        </option>
                    ))}
                </select>

                <p className="mt-2 text-xs text-gray-500">
                    Select the department this designation belongs to.
                </p>
            </div>

            <div className="flex justify-end">
                <button
                    type="submit"
                    disabled={isLoading || !name.trim() || !departmentId}
                    className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {isLoading
                        ? 'Saving...'
                        : isEditing
                            ? 'Update Designation'
                            : 'Create Designation'}
                </button>
            </div>
        </form>
    )
}

export default DesignationForm
