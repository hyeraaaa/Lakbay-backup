"use client"

import { useState, useEffect } from "react"
import { verificationService, type VerificationRequest } from "@/services/verificationServices"
import { registrationService } from "@/services/registrationService"
import { ownerEnrollmentService } from "@/services/ownerEnrollmentService"
import { adminReviewService, type AdminReviewItem } from "@/services/adminReviewService"
import { getAccessToken } from "@/lib/jwt"

// Extended interface to handle all types of requests
interface ExtendedRequest extends VerificationRequest {
  vehicle?: {
    brand: string
    model: string
    year: number
  }
  isRegistration?: boolean
}

export function useVerificationRequest(id: string | undefined) {
  const [request, setRequest] = useState<ExtendedRequest | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedImage, setSelectedImage] = useState<string | null>(null)

  const fetchRequest = async (requestId: string) => {
    try {
      setLoading(true)
      
      // Prefer unified admin review endpoint
      const item: AdminReviewItem | null = await adminReviewService.getById(requestId)
      if (item) {
        setRequest(item)
        return
      }
      // Fallback to legacy verification endpoint for safety
      const legacy = await verificationService.getById(requestId)
      setRequest(legacy)
    } catch (e) {
      console.error("Error fetching request:", e)
      setRequest(null)
    } finally {
      setLoading(false)
    }
  }

  const approveRequest = async (verificationId: string) => {
    // Check if this is a vehicle registration
    if (verificationId.startsWith('reg_')) {
      const registrationId = verificationId.replace('reg_', '')
      try {
        await registrationService.reviewRegistration(parseInt(registrationId), "approved", "Registration approved")
        return true
      } catch (error) {
        console.error("Error approving registration:", error)
        return false
      }
    }
    
    // Check if this is a business permit/host enrollment (owner enrollment)
    if (verificationId.startsWith('owner_')) {
      const ownerId = verificationId.replace('owner_', '')
      try {
        return await ownerEnrollmentService.approve(ownerId)
      } catch (error) {
        console.error("Error approving owner enrollment:", error)
        return false
      }
    }
    
    // Check if this is a verification request
    if (verificationId.startsWith('ver_')) {
      const verId = verificationId.replace('ver_', '')
      return await verificationService.approve(verId)
    }
    
    // Legacy fallback for numeric IDs (owner enrollment)
    if (/^\d+$/.test(verificationId)) {
      try {
        return await ownerEnrollmentService.approve(verificationId)
      } catch (error) {
        console.error("Error approving owner enrollment:", error)
        return false
      }
    }
    
    // Legacy verification approval
    return await verificationService.approve(verificationId)
  }

  const rejectRequest = async (verificationId: string) => {
    // Check if this is a vehicle registration
    if (verificationId.startsWith('reg_')) {
      const registrationId = verificationId.replace('reg_', '')
      try {
        await registrationService.reviewRegistration(parseInt(registrationId), "rejected", "Registration rejected")
        return true
      } catch (error) {
        console.error("Error rejecting registration:", error)
        return false
      }
    }
    
    // Check if this is a business permit/host enrollment (owner enrollment)
    if (verificationId.startsWith('owner_')) {
      const ownerId = verificationId.replace('owner_', '')
      try {
        return await ownerEnrollmentService.reject(ownerId)
      } catch (error) {
        console.error("Error rejecting owner enrollment:", error)
        return false
      }
    }
    
    // Check if this is a verification request
    if (verificationId.startsWith('ver_')) {
      const verId = verificationId.replace('ver_', '')
      return await verificationService.reject(verId)
    }
    
    // Legacy fallback for numeric IDs (owner enrollment)
    if (/^\d+$/.test(verificationId)) {
      try {
        return await ownerEnrollmentService.reject(verificationId)
      } catch (error) {
        console.error("Error rejecting owner enrollment:", error)
        return false
      }
    }
    
    // Legacy verification rejection
    return await verificationService.reject(verificationId)
  }

  const openImage = (imageUrl: string) => {
    setSelectedImage(imageUrl)
  }

  const closeImage = () => {
    setSelectedImage(null)
  }

  const getImageSrc = (path?: string | null) => {
    return verificationService.getImageSrc(path)
  }

  useEffect(() => {
    if (id) {
      fetchRequest(id)
    }
  }, [id])

  return {
    // Data and loading state
    request,
    loading,
    refetch: () => id && fetchRequest(id),
    // Action functions
    approveRequest,
    rejectRequest,
    // Image modal state and functions
    selectedImage,
    openImage,
    closeImage,
    // Utility functions
    getImageSrc,
  }
}

export type { VerificationRequest, ExtendedRequest }
