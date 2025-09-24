import { apiRequest } from "@/lib/jwt"
import type { VerificationRequest } from "./verificationServices"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL

// Unified review item coming from the backend. We normalize it to VerificationRequest-compatible shape.
export type AdminReviewItem = VerificationRequest & {
  vehicle?: {
    brand: string
    model: string
    year: number
  }
  isRegistration?: boolean
}

function normalizeDocUrls(raw: any): string[] | undefined {
  if (Array.isArray(raw)) return raw.filter(Boolean)
  if (typeof raw === "string") {
    try {
      const maybe = JSON.parse(raw)
      if (Array.isArray(maybe)) return maybe.filter(Boolean)
      if (typeof maybe === "string" && maybe.length > 0) return [maybe]
      if (raw.length > 0) return [raw]
    } catch {
      if (raw.length > 0) return [raw]
    }
  }
  return undefined
}

function mapItem(it: any): AdminReviewItem {
  // Handle different data structures based on itemType
  const itemType = it.itemType
  
  let userInfo, reviewerInfo, docType, docUrl, docUrls, vehicleInfo, verificationId, userId, status, submittedAt, reviewedAt, reviewedBy, notes

  if (itemType === 'registration') {
    // Vehicle registration data structure
    userInfo = it.vehicle?.users
    reviewerInfo = it.reviewed_by_user
    docType = "vehicle_registration"
    docUrl = it.original_receipt || ""
    docUrls = [it.original_receipt, it.certificate_of_registration, it.additional_document].filter(Boolean)
    vehicleInfo = it.vehicle
    verificationId = `reg_${it.registration_id}`
    userId = it.vehicle?.owner_id || it.vehicle?.users?.user_id
    status = it.status
    submittedAt = it.submitted_at
    reviewedAt = it.reviewed_at
    reviewedBy = it.reviewed_by
    notes = it.review_notes
  } else if (itemType === 'verification') {
    // Account verification data structure
    userInfo = it.users_verification_user_idTousers
    reviewerInfo = it.users_verification_reviewed_byTousers
    docType = it.doc_type
    docUrl = it.doc_url
    docUrls = normalizeDocUrls(it.doc_urls ?? it.doc_url)
    verificationId = `ver_${it.verification_id}`
    userId = it.user_id
    status = it.status
    submittedAt = it.submitted_at
    reviewedAt = it.reviewed_at
    reviewedBy = it.reviewed_by
    notes = it.notes
  } else if (itemType === 'owner_enrollment') {
    // Business permit/host enrollment data structure
    userInfo = it.user
    reviewerInfo = it.reviewer
    docType = "business_license"
    docUrl = it.permit_url
    docUrls = [it.permit_url].filter(Boolean)
    verificationId = `owner_${it.request_id}`
    userId = it.user_id
    status = it.status
    submittedAt = it.submitted_at
    reviewedAt = it.reviewed_at
    reviewedBy = it.reviewed_by
    notes = it.notes
  } else {
    // Fallback for unknown structure
    userInfo = it.user || it.users_verification_user_idTousers
    reviewerInfo = it.reviewed_by_user || it.reviewer || it.users_verification_reviewed_byTousers
    docType = it.doc_type || "id_card"
    docUrl = it.doc_url || it.permit_url || ""
    docUrls = normalizeDocUrls(it.doc_urls ?? it.doc_url ?? it.permit_url)
    verificationId = String(it.verification_id ?? it.request_id ?? it.registration_id ?? it.id)
    userId = String(it.user_id ?? it.owner_id ?? userInfo?.user_id ?? "")
    status = it.status || "pending"
    submittedAt = it.submitted_at || it.created_at || new Date().toISOString()
    reviewedAt = it.reviewed_at
    reviewedBy = it.reviewed_by
    notes = it.notes ?? it.review_notes
    vehicleInfo = it.vehicle
  }

  const name = userInfo ? `${userInfo.first_name || ""} ${userInfo.last_name || ""}`.trim() : ""
  const reviewerName = reviewerInfo ? `${reviewerInfo.first_name || ""} ${reviewerInfo.last_name || ""}`.trim() : undefined

  const base: AdminReviewItem = {
    verification_id: verificationId,
    user_id: String(userId),
    doc_type: docType as AdminReviewItem["doc_type"],
    doc_url: docUrl,
    doc_urls: docUrls,
    status: status as AdminReviewItem["status"],
    submitted_at: submittedAt,
    reviewed_at: reviewedAt,
    reviewed_by: reviewedBy ? String(reviewedBy) : undefined,
    reviewed_by_name: reviewerName,
    notes: notes,
    user: userInfo
      ? {
          name,
          email: userInfo.email,
          profile_picture: userInfo.profile_picture || null,
        }
      : undefined,
  }

  if (vehicleInfo) {
    base.vehicle = {
      brand: vehicleInfo.brand,
      model: vehicleInfo.model,
      year: vehicleInfo.year,
    }
    base.isRegistration = true
  }

  return base
}

export const adminReviewService = {
  async getAll(): Promise<AdminReviewItem[]> {
    const response = await apiRequest(`${API_BASE_URL}/api/admin/reviews`, {
      headers: {
        "Content-Type": "application/json",
      },
    })
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.message || "Failed to fetch admin reviews")
    }
    const data = await response.json().catch(() => ({} as any))
    
    // Debug logging to see what we're getting
    console.log("Admin reviews response:", data)
    
    const list: any[] = Array.isArray(data?.items) ? data.items : Array.isArray(data) ? data : Array.isArray(data?.reviews) ? data.reviews : []
    
    // Debug logging to see the mapped items
    const mapped = list.map(mapItem)
    console.log("Mapped admin review items:", mapped)
    
    return mapped
  },

  async getById(id: string): Promise<AdminReviewItem | null> {
    // If a dedicated endpoint exists, prefer it. Fallback to list and filter.
    try {
      const response = await apiRequest(`${API_BASE_URL}/api/admin/reviews/${id}`, {
        headers: {
          "Content-Type": "application/json",
        },
      })
      if (response.ok) {
        const one = await response.json().catch(() => null)
        if (!one) return null
        return mapItem(one)
      }
    } catch {}

    try {
      const all = await this.getAll()
      return all.find((x) => String(x.verification_id) === String(id)) || null
    } catch (e) {
      return null
    }
  },
}

export type { VerificationRequest }


