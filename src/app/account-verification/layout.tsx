"use client"
import { ProtectedRoute } from "@/components/protected-routes/ProtectedRoute"
import { useJWT } from "@/contexts/JWTContext"
import { LayoutWrapper } from "@/components/sidebar/layoutWrapper"
import Navbar from "@/components/navbar/navbar"
import { NotificationProvider } from "@/components/NotificationProvider"

export default function AccountVerificationLayout({ children }: { children: React.ReactNode }) {
  const { user } = useJWT()
  const userType = user?.user_type?.toLowerCase()
  const shouldUseSidebar = userType === "admin" || userType === "owner"
  const showNavbar = userType === "customer"

  return (
    <ProtectedRoute requireAuth={true}>
      <NotificationProvider>
        {showNavbar && <Navbar />}
        {shouldUseSidebar ? <LayoutWrapper>{children}</LayoutWrapper> : children}
      </NotificationProvider>
    </ProtectedRoute>
  )
}