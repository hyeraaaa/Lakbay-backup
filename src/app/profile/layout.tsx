"use client"
import { ProtectedRoute } from "@/components/protected-routes/ProtectedRoute"
import { useJWT } from "@/contexts/JWTContext"
import { LayoutWrapper } from "@/components/sidebar/layoutWrapper"
import Navbar from "@/components/navbar/navbar"

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  const { user } = useJWT()
  const userType = user?.user_type?.toLowerCase()
  const shouldUseSidebar = userType === "admin" || userType === "owner"
    const showNavbar = userType === "customer"

  return (
    <ProtectedRoute requireAuth={true}>
      {showNavbar && <Navbar />}
      {shouldUseSidebar ? <LayoutWrapper>{children}</LayoutWrapper> : children}
    </ProtectedRoute>
  )
}


