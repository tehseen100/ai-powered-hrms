import { Search } from 'lucide-react'

function EmployeeSearch({ value, onChange }) {
    return (
        <div className="relative w-full max-w-md">
            <Search
                size={19}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
                type="search"
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder="Search by name, email, or employee number..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
        </div>
    )
}

export default EmployeeSearch
