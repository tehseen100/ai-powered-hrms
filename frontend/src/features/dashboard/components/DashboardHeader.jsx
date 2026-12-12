function DashboardHeader({ title, description }) {
    return (
        <div className="mb-8">
            <h1 className="text-2xl font-bold text-slate-800">
                {title}
            </h1>

            <p className="mt-2 text-sm text-slate-500">
                {description}
            </p>
        </div>
    )
}

export default DashboardHeader
