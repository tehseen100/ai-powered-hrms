import { useEffect, useState } from 'react'

const emptyForm = {
    employee_number: '',
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    hire_date: '',
    employment_status: 'active',
    department_id: '',
    designation_id: '',
}

function EmployeeForm({
    initialData,
    departments,
    designations,
    onSubmit,
    submitLabel,
}) {
    const [formData, setFormData] = useState(emptyForm)
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState('')

    useEffect(() => {
        if (initialData) {
            setFormData({
                employee_number: initialData.employee_number || '',
                first_name: initialData.first_name || '',
                last_name: initialData.last_name || '',
                email: initialData.email || '',
                phone: initialData.phone || '',
                hire_date: initialData.hire_date || '',
                employment_status: initialData.employment_status || 'active',
                department_id: initialData.department_id || '',
                designation_id: initialData.designation_id || '',
            })
        }
    }, [initialData])

    const availableDesignations = designations.filter(
        (designation) =>
            designation.department_id === formData.department_id,
    )

    const handleChange = (event) => {
        const { name, value } = event.target

        setFormData((previous) => ({
            ...previous,
            [name]: value,
            ...(name === 'department_id' ? { designation_id: '' } : {}),
        }))
    }

    const handleSubmit = async (event) => {
        event.preventDefault()
        setError('')
        setSubmitting(true)

        try {
            const payload = {
                ...formData,
                phone: formData.phone.trim() || null,
            }

            if (initialData) {
                delete payload.employee_number
            }

            await onSubmit(payload)
        } catch (err) {
            const detail = err.response?.data?.detail

            setError(
                typeof detail === 'string'
                    ? detail
                    : Array.isArray(detail)
                        ? detail.map((item) => item.msg).join(', ')
                        : 'Unable to save employee. Please try again.',
            )
        } finally {
            setSubmitting(false)
        }
    }

    const inputClass =
        'mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100'

    const labelClass = 'text-sm font-medium text-slate-700'

    return (
        <form
            onSubmit={handleSubmit}
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        >
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

                {!initialData && (
                    <div>
                        <label className={labelClass}>
                            Employee Number
                        </label>
                        <input
                            required
                            name="employee_number"
                            value={formData.employee_number}
                            onChange={handleChange}
                            maxLength={30}
                            className={inputClass}
                        />
                    </div>
                )}

                <div>
                    <label className={labelClass}>
                        First Name
                    </label>
                    <input
                        required
                        name="first_name"
                        value={formData.first_name}
                        onChange={handleChange}
                        maxLength={100}
                        className={inputClass}
                    />
                </div>

                <div>
                    <label className={labelClass}>
                        Last Name
                    </label>
                    <input
                        required
                        name="last_name"
                        value={formData.last_name}
                        onChange={handleChange}
                        maxLength={100}
                        className={inputClass}
                    />
                </div>

                <div>
                    <label className={labelClass}>
                        Email Address
                    </label>
                    <input
                        required
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className={inputClass}
                    />
                </div>

                <div>
                    <label className={labelClass}>
                        Phone Number
                    </label>
                    <input
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        maxLength={20}
                        className={inputClass}
                    />
                </div>

                <div>
                    <label className={labelClass}>
                        Hire Date
                    </label>
                    <input
                        required
                        type="date"
                        name="hire_date"
                        value={formData.hire_date}
                        onChange={handleChange}
                        className={inputClass}
                    />
                </div>

                <div>
                    <label className={labelClass}>
                        Employment Status
                    </label>
                    <select
                        name="employment_status"
                        value={formData.employment_status}
                        onChange={handleChange}
                        className={inputClass}
                    >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="terminated">Terminated</option>
                    </select>
                </div>

                <div>
                    <label className={labelClass}>
                        Department
                    </label>
                    <select
                        required
                        name="department_id"
                        value={formData.department_id}
                        onChange={handleChange}
                        className={inputClass}
                    >
                        <option value="">Select department</option>

                        {departments.map((department) => (
                            <option key={department.id} value={department.id}>
                                {department.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className={labelClass}>
                        Designation
                    </label>
                    <select
                        required
                        name="designation_id"
                        value={formData.designation_id}
                        onChange={handleChange}
                        disabled={!formData.department_id}
                        className={inputClass}
                    >
                        <option value="">Select designation</option>

                        {availableDesignations.map((designation) => (
                            <option key={designation.id} value={designation.id}>
                                {designation.name}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {error && (
                <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            <div className="mt-8 flex justify-end">
                <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {submitting ? 'Saving...' : submitLabel}
                </button>
            </div>
        </form>
    )
}

export default EmployeeForm
