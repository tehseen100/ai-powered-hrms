import { Link } from 'react-router-dom'
import { Eye, Pencil } from 'lucide-react'

function EmployeeTable({ employees, canEdit }) {
    if (employees.length === 0) {
        return (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
                <p className="font-medium text-slate-700">
                    No employees found
                </p>
                <p className="mt-1 text-sm text-slate-500">
                    Try changing your search or filters.
                </p>
            </div>
        )
    }

    return (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                    <tr>
                        <th className="px-6 py-4">Employee</th>
                        <th className="px-6 py-4">Employee ID</th>
                        <th className="px-6 py-4">Email</th>
                        <th className="px-6 py-4">Hire Date</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                    {employees.map((employee) => (
                        <tr
                            key={employee.id}
                            className="transition hover:bg-slate-50"
                        >
                            <td className="px-6 py-4">
                                <div className="font-medium text-slate-800">
                                    {employee.first_name} {employee.last_name}
                                </div>
                            </td>

                            <td className="px-6 py-4 text-slate-600">
                                {employee.employee_number}
                            </td>

                            <td className="px-6 py-4 text-slate-600">
                                {employee.email}
                            </td>

                            <td className="px-6 py-4 text-slate-600">
                                {employee.hire_date}
                            </td>

                            <td className="px-6 py-4">
                                <span
                                    className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${employee.employment_status === 'active'
                                        ? 'bg-green-100 text-green-700'
                                        : 'bg-slate-100 text-slate-600'
                                        }`}
                                >
                                    {employee.employment_status}
                                </span>
                            </td>

                            <td className="px-6 py-4">
                                <div className="flex justify-end gap-2">
                                    <Link
                                        to={`/employees/${employee.id}`}
                                        title="View employee"
                                        aria-label="View employee"
                                        className="rounded-lg p-2 text-slate-500 transition hover:bg-blue-50 hover:text-blue-600"
                                    >
                                        <Eye size={18} />
                                    </Link>

                                    {canEdit && (
                                        <Link
                                            to={`/employees/${employee.id}/edit`}
                                            title="Edit employee"
                                            aria-label="Edit employee"
                                            className="rounded-lg p-2 text-slate-500 transition hover:bg-amber-50 hover:text-amber-600"
                                        >
                                            <Pencil size={18} />
                                        </Link>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

export default EmployeeTable
