import {
    createContext,
    useContext,
    useEffect,
    useState,
} from 'react'

import { getCurrentUser, loginUser } from './authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        const initializeAuth = async () => {
            const token = sessionStorage.getItem('access_token')

            if (!token) {
                setIsLoading(false)
                return
            }

            try {
                const currentUser = await getCurrentUser()
                setUser(currentUser)
            } catch {
                sessionStorage.removeItem('access_token')
                setUser(null)
            } finally {
                setIsLoading(false)
            }
        }

        initializeAuth()
    }, [])

    const login = async (credentials) => {
        const data = await loginUser(credentials)

        sessionStorage.setItem('access_token', data.access_token)

        try {
            const currentUser = await getCurrentUser()
            setUser(currentUser)

            return currentUser
        } catch (error) {
            sessionStorage.removeItem('access_token')
            setUser(null)

            throw error
        }
    }

    const logout = () => {
        sessionStorage.removeItem('access_token')
        setUser(null)
    }

    const value = {
        user,
        isLoading,
        isAuthenticated: Boolean(user),
        login,
        logout,
    }

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const context = useContext(AuthContext)

    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider')
    }

    return context
}
