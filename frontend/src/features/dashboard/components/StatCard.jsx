
function StatCard({ title, value, description, icon: Icon, isLoading }) {
    return (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
            <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                    {title}
                </p>

                <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                    <Icon size={20} />
                </div>
            </div>

            <h2 className="mt-4 text-3xl font-bold text-slate-800">
                {isLoading
                    ? '...'
                    : value !== null && value !== undefined
                        ? Number(value).toLocaleString()
                        : '—'}
            </h2>

            <p className="mt-2 text-xs text-slate-400">
                {description}
            </p>
        </div>
    )
}

export default StatCard
