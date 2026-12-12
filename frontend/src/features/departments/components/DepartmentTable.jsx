import { Link } from 'react-router-dom'
import { Pencil } from 'lucide-react'

function DepartmentTable({ departments, canEdit, onToggleStatus }) {
    if (departments.length === 0) {
        return (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
                <p className="font-medium text-slate-700">
                    No departments found
                </p>
            </div>
        )
    }

    return (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full min-w-[700px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                    <tr>
                        <th className="px-6 py-4">Department</th>
                        <th className="px-6 py-4">Description</th>
                        <th className="px-6 py-4">Status</th>
                        {canEdit && <th className="px-6 py-4 text-right">Actions</th>}
                    </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                    {departments.map((department) => (
                        <tr key={department.id} className="hover:bg-slate-50">
                            <td className="px-6 py-4 font-medium text-slate-800">
                                {department.name}
                            </td>

                            <td className="px-6 py-4 text-slate-600">
                                {department.description || '—'}
                            </td>

                            <td className="px-6 py-4">
                                <span
                                    className={`rounded-full px-3 py-1 text-xs font-medium ${department.is_active
                                        ? 'bg-green-100 text-green-700'
                                        : 'bg-slate-100 text-slate-600'
                                        }`}
                                >
                                    {department.is_active ? 'Active' : 'Inactive'}
                                </span>
                            </td>

                            {canEdit && (
                                <td className="px-6 py-4">
                                    <div className="flex justify-end gap-2">
                                        <Link
                                            to={`/departments/${department.id}/edit`}
                                            title="Edit department"
                                            className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                                        >
                                            <Pencil size={18} />
                                        </Link>

                                        <button
                                            type="button"
                                            onClick={() => onToggleStatus(department)}
                                            className={`rounded-lg px-3 py-2 text-xs font-medium ${department.is_active
                                                ? 'bg-red-50 text-red-600 hover:bg-red-100'
                                                : 'bg-green-50 text-green-700 hover:bg-green-100'
                                                }`}
                                        >
                                            {department.is_active ? 'Deactivate' : 'Activate'}
                                        </button>
                                    </div>
                                </td>
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

export default DepartmentTable
