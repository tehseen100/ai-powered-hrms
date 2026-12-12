
import { Outlet } from 'react-router-dom'

import Sidebar from './Sidebar'

function DashboardLayout() {
    return (
        <div className="flex h-screen overflow-hidden bg-slate-50">
            {/* Sidebar */}
            <Sidebar />

            {/* Main Content */}
            <main className="dashboard-content min-h-0 min-w-0 flex-1 overflow-y-auto p-6 sm:p-8">
                <Outlet />
            </main>
        </div>
    )
}

export default DashboardLayout
