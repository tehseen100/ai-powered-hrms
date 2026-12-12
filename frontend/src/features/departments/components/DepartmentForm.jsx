
import { useEffect, useState } from 'react'

function DepartmentForm({
    initialData,
    onSubmit,
    submitLabel,
}) {
    const [name, setName] = useState('')
    const [description, setDescription] = useState('')
    const [isActive, setIsActive] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState('')

    useEffect(() => {
        if (initialData) {
            setName(initialData.name || '')
            setDescription(initialData.description || '')
            setIsActive(initialData.is_active)
        }
    }, [initialData])

    const handleSubmit = async (event) => {
        event.preventDefault()
        setError('')
        setSubmitting(true)

        try {
            await onSubmit({
                name: name.trim(),
                description: description.trim() || null,
                is_active: isActive,
            })
        } catch (err) {
            const detail = err.response?.data?.detail

            setError(
                typeof detail === 'string'
                    ? detail
                    : 'Unable to save department.',
            )
        } finally {
            setSubmitting(false)
        }
    }

    const inputClass =
        'mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100'

    return (
        <form
            onSubmit={handleSubmit}
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        >
            <div className="space-y-6">
                <div>
                    <label className="text-sm font-medium text-slate-700">
                        Department Name
                    </label>

                    <input
                        required
                        minLength={1}
                        maxLength={100}
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        className={inputClass}
                        placeholder="Enter department name"
                    />
                </div>

                <div>
                    <label className="text-sm font-medium text-slate-700">
                        Description
                    </label>

                    <textarea
                        rows={4}
                        value={description}
                        onChange={(event) => setDescription(event.target.value)}
                        className={inputClass}
                        placeholder="Enter department description"
                    />
                </div>

                <label className="flex items-center gap-3 text-sm text-slate-700">
                    <input
                        type="checkbox"
                        checked={isActive}
                        onChange={(event) => setIsActive(event.target.checked)}
                        className="h-4 w-4 accent-blue-600"
                    />
                    Department is active
                </label>
            </div>

            {error && (
                <div className="mt-6 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            <div className="mt-8 flex justify-end">
                <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                >
                    {submitting ? 'Saving...' : submitLabel}
                </button>
            </div>
        </form>
    )
}

export default DepartmentForm
