import { apiRequest } from "@/lib/jwt"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export interface VerificationRequest {
  verification_id: string
  user_id: string
  doc_type: "driver_license" | "passport" | "id_card" | "business_license" | "vehicle_registration"
  doc_url: string
  doc_urls?: string[]
  status: "pending" | "approved" | "rejected"
  submitted_at: string
  reviewed_at?: string
  reviewed_by?: string
  reviewed_by_name?: string
  notes?: string
  user?: {
    name: string
    email: string
    profile_picture?: string | null
  }
}

export const verificationService = {
  async getAll(): Promise<VerificationRequest[]> {
    const response = await apiRequest(`${API_BASE_URL}/api/verification`, {
      headers: {
        "Content-Type": "application/json",
      },
    })
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.message || "Failed to fetch verification requests")
    }

    const data = await response.json()
    const mapped: VerificationRequest[] = (data?.verifications || []).map((v: any) => {
      const userInfo = v?.users_verification_user_idTousers
      const reviewerInfo = v?.users_verification_reviewed_byTousers
      const name = userInfo ? `${userInfo.first_name || ""} ${userInfo.last_name || ""}`.trim() : ""
      return {
        verification_id: v.verification_id,
        user_id: v.user_id,
        doc_type: v.doc_type,
        doc_url: v.doc_url,
        status: v.status,
        submitted_at: v.submitted_at,
        reviewed_at: v.reviewed_at,
        reviewed_by: v.reviewed_by,
        reviewed_by_name: reviewerInfo
          ? `${reviewerInfo.first_name || ""} ${reviewerInfo.last_name || ""}`.trim()
          : undefined,
        notes: v.notes,
        user: userInfo ? { name, email: userInfo.email } : undefined,
      }
    })
    return mapped
  },

  async getById(requestId: string): Promise<VerificationRequest | null> {
    try {
      const response = await apiRequest(`${API_BASE_URL}/api/verification`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      })
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.message || "Failed to fetch")
      }

      const data = await response.json()
      const list = (data?.verifications || []) as any[]
      const v = list.find((x) => String(x.verification_id) === String(requestId))

      if (!v) return null

      const userInfo = v?.users_verification_user_idTousers
      const reviewerInfo = v?.users_verification_reviewed_byTousers
      const name = userInfo ? `${userInfo.first_name || ""} ${userInfo.last_name || ""}`.trim() : ""

      // Parse doc_url which may be a JSON array or a single string
      let parsedDocUrls: string[] = []
      if (typeof v.doc_url === "string") {
        try {
          const maybeArray = JSON.parse(v.doc_url)
          if (Array.isArray(maybeArray)) {
            parsedDocUrls = maybeArray.filter(Boolean)
          } else if (typeof maybeArray === "string" && maybeArray.length > 0) {
            parsedDocUrls = [maybeArray]
          } else if (v.doc_url.length > 0) {
            parsedDocUrls = [v.doc_url]
          }
        } catch {
          // not JSON, treat as raw single URL
          if (v.doc_url.length > 0) parsedDocUrls = [v.doc_url]
        }
      }

      const mapped: VerificationRequest = {
        verification_id: v.verification_id,
        user_id: v.user_id,
        doc_type: v.doc_type,
        doc_url: v.doc_url,
        doc_urls: parsedDocUrls,
        status: v.status,
        submitted_at: v.submitted_at,
        reviewed_at: v.reviewed_at,
        reviewed_by: v.reviewed_by,
        reviewed_by_name: reviewerInfo
          ? `${reviewerInfo.first_name || ""} ${reviewerInfo.last_name || ""}`.trim()
          : undefined,
        notes: v.notes,
        user: userInfo ? { 
          name, 
          email: userInfo.email,
          profile_picture: userInfo.profile_picture || null
        } : undefined,
      }

      return mapped
    } catch (e) {
      console.error("Error fetching request:", e)
      return null
    }
  },

  async getStatus() {
    const response = await apiRequest(`${API_BASE_URL}/api/verification/status`, {
      headers: {
        "Content-Type": "application/json",
      },
    })
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.message || "Failed to fetch verification status")
    }
    return response.json()
  },

  async submit(documentType: string, frontFile: File, backFile: File) {
    const formData = new FormData()
    formData.append("documentType", documentType)
    formData.append("documentFront", frontFile)
    formData.append("documentBack", backFile)

    const response = await apiRequest(`${API_BASE_URL}/api/verification/submit`, {
      method: "POST",
      body: formData,
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.message || `Verification submission failed: ${response.statusText}`)
    }
    return response.json()
  },

  async approve(verificationId: string): Promise<boolean> {
    try {
      const response = await apiRequest(`${API_BASE_URL}/api/verification/${verificationId}/review`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: "approved",
          notes:
            "Verification request has been approved. All submitted documents meet the required standards and have been successfully verified.",
        }),
      })

      return response.ok
    } catch (error) {
      console.error("Error approving request:", error)
      return false
    }
  },

  async reject(verificationId: string): Promise<boolean> {
    try {
      const response = await apiRequest(`${API_BASE_URL}/api/verification/${verificationId}/review`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: "rejected",
          notes:
            "Verification request has been rejected. The submitted documents do not meet the required standards or are incomplete. Please resubmit with valid documentation.",
        }),
      })

      return response.ok
    } catch (error) {
      console.error("Error rejecting request:", error)
      return false
    }
  },

  getImageSrc(path?: string | null): string {
    if (!path) return "/placeholder.svg"
    if (/^https?:\/\//i.test(path)) return path
    const normalized = path.startsWith("/") ? path.slice(1) : path
    return `${API_BASE_URL}/${normalized}`
  },
}
