
import { Link } from 'react-router-dom'
import { Pencil, BriefcaseBusiness } from 'lucide-react'

function DesignationTable({
    designations,
    departments,
    canEdit,
}) {
    const departmentMap = new Map(
        departments.map((department) => [
            department.id,
            department.name,
        ]),
    )

    if (designations.length === 0) {
        return (
            <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
                <BriefcaseBusiness className="mx-auto mb-3 h-10 w-10 text-gray-400" />
                <h3 className="font-semibold text-gray-800">
                    No designations found
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                    Create a designation to get started.
                </p>
            </div>
        )
    }

    return (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                        <tr>
                            <th className="px-6 py-4 font-semibold">Designation</th>
                            <th className="px-6 py-4 font-semibold">Department</th>
                            {canEdit && (
                                <th className="px-6 py-4 text-right font-semibold">
                                    Actions
                                </th>
                            )}
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100">
                        {designations.map((designation) => (
                            <tr key={designation.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 font-medium text-gray-800">
                                    {designation.name}
                                </td>

                                <td className="px-6 py-4 text-gray-600">
                                    {departmentMap.get(designation.department_id) ??
                                        'Department unavailable'}
                                </td>

                                {canEdit && (
                                    <td className="px-6 py-4 text-right">
                                        <Link
                                            to={`/designations/${designation.id}/edit`}
                                            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50"
                                        >
                                            <Pencil size={16} />
                                            Edit
                                        </Link>
                                    </td>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

export default DesignationTable
