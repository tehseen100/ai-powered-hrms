import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom'

import LoginPage from './features/auth/LoginPage'
import DashboardPage from './features/dashboard/DashboardPage'
import ProtectedRoute from './routes/ProtectedRoute'
import DashboardLayout from './components/layout/DashboardLayout'
import { useAuth } from './features/auth/AuthContext'

// Employee pages
import EmployeeListPage from './features/employees/EmployeeListPage'
import EmployeeDetailsPage from './features/employees/EmployeeDetailsPage'
import EmployeeFormPage from './features/employees/EmployeeFormPage'

// Department pages
import DepartmentListPage from './features/departments/DepartmentListPage'
import DepartmentFormPage from './features/departments/DepartmentFormPage'

// Designation pages
import DesignationListPage from './features/designations/DesignationListPage'
import DesignationFormPage from './features/designations/DesignationFormPage'

// Chatbot pages
import HRChatbotPage from './features/chat/HRChatbotPage'

function LoginRoute() {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return null
  }

  if (user) {
    return <Navigate to="/dashboard" replace />
  }

  return <LoginPage />
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginRoute />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>

            {/* Dashboard */}
            <Route
              path="/dashboard"
              element={<DashboardPage />}
            />

            {/* Employee Routes */}
            <Route
              path="/employees"
              element={<EmployeeListPage />}
            />

            <Route
              path="/employees/:employeeId"
              element={<EmployeeDetailsPage />}
            />

            <Route element={<ProtectedRoute allowedRoles={['Admin', 'HR Manager']} />}>
              <Route
                path="/employees/new"
                element={<EmployeeFormPage />}
              />

              <Route
                path="/employees/:employeeId/edit"
                element={<EmployeeFormPage />}
              />
            </Route>

            {/* Department Routes */}
            <Route
              path="/departments"
              element={<DepartmentListPage />}
            />

            <Route element={<ProtectedRoute allowedRoles={['Admin']} />}>
              <Route
                path="/departments/new"
                element={<DepartmentFormPage />}
              />

              <Route
                path="/departments/:departmentId/edit"
                element={<DepartmentFormPage />}
              />
            </Route>

            {/* Designation Routes */}
            <Route
              path="/designations"
              element={<DesignationListPage />}
            />

            <Route element={<ProtectedRoute allowedRoles={['Admin']} />}>
              <Route
                path="/designations/new"
                element={<DesignationFormPage />}
              />

              <Route
                path="/designations/:designationId/edit"
                element={<DesignationFormPage />}
              />
            </Route>

            {/* Chatbot Routes */}
            <Route
              path="hr-assistant"
              element={<HRChatbotPage />}
            />

          </Route>
        </Route>

        <Route
          path="*"
          element={<Navigate to="/dashboard" replace />}
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App
