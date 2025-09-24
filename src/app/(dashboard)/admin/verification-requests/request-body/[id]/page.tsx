"use client"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, CheckCircle, XCircle } from "lucide-react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { useVerificationRequest, type ExtendedRequest } from "@/hooks/account-verification/useReviewVerification"
import { decodeId } from "@/lib/idCodec"
import VerificationRequestDetailSkeleton from "@/components/verification-requests/VerificationRequestDetailSkeleton"

const getTypeBadge = (docType: ExtendedRequest["doc_type"]) => {
  switch (docType) {
    case "driver_license":
      return (
        <Badge variant="secondary" className="bg-blue-100 text-blue-700">
          Driver License
        </Badge>
      )
    case "passport":
      return (
        <Badge variant="secondary" className="bg-purple-100 text-purple-700">
          Passport
        </Badge>
      )
    case "id_card":
      return (
        <Badge variant="secondary" className="bg-orange-100 text-orange-700">
          National ID
        </Badge>
      )
    case "business_license":
      return (
        <Badge variant="secondary" className="bg-emerald-100 text-emerald-700">
          Business License
        </Badge>
      )
    case "vehicle_registration":
      return (
        <Badge variant="secondary" className="bg-indigo-100 text-indigo-700">
          Vehicle Registration
        </Badge>
      )
    default:
      return null
  }
}

export default function RequestDetailPage() {
  const params = useParams()
  const decodedId = decodeId(params.id as string) || (params.id as string)
  const {
    request,
    loading,
    refetch,
    approveRequest,
    rejectRequest,
    selectedImage,
    openImage,
    closeImage,
    getImageSrc,
  } = useVerificationRequest(decodedId)

  const handleApprove = async () => {
    if (!request) return
    const success = await approveRequest(String(request.verification_id))
    if (success) {
      refetch()
    }
  }

  const handleReject = async () => {
    if (!request) return
    const success = await rejectRequest(String(request.verification_id))
    if (success) {
      refetch()
    }
  }

  if (loading) {
    return <VerificationRequestDetailSkeleton />
  }

  if (!request) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-gray-500">Verification request not found</div>
      </div>
    )
  }

  return (
    <div className="bg-white">
      <header className="border-b border-gray-200 bg-white px-6 py-3">
        <div className="flex items-center gap-4">
          <Link href="/admin/verification-requests">
            <Button variant="ghost" size="sm" className="text-gray-600 hover:bg-gray-100">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            {request.user?.profile_picture ? (
              <img
                src={getImageSrc(request.user.profile_picture) || "/placeholder.svg"}
                alt={request.user?.name || "User"}
                className="w-8 h-8 rounded-full object-cover"
              />
            ) : (
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                {request.user?.name?.charAt(0) || request.user_id.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <h1 className="text-base font-medium text-gray-900">{request.user?.name || `User ${request.user_id}`}</h1>
              <p className="text-sm text-gray-500">
                {request.doc_type === "vehicle_registration" 
                  ? "Vehicle Registration Request" 
                  : "Verification Request"}
              </p>
            </div>
            <div className="ml-auto text-sm text-gray-500">{new Date(request.submitted_at).toLocaleDateString()}</div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-6">
        <div className="space-y-4">
          <div className="text-sm text-gray-600">
            {request.doc_type === "vehicle_registration" 
              ? `${request.doc_urls?.length || 0} vehicle registration documents` 
              : `${request.doc_urls?.length || (request.doc_url ? 1 : 0)} attachments`} • {
              request.doc_type === "business_license" ? (
                <Badge variant="secondary" className="bg-emerald-100 text-emerald-700">Business Permit</Badge>
              ) : request.doc_type === "driver_license" ? (
                <Badge variant="secondary" className="bg-blue-100 text-blue-700">Driver License</Badge>
              ) : request.doc_type === "passport" ? (
                <Badge variant="secondary" className="bg-purple-100 text-purple-700">Passport</Badge>
              ) : request.doc_type === "id_card" ? (
                <Badge variant="secondary" className="bg-orange-100 text-orange-700">National ID</Badge>
              ) : request.doc_type === "vehicle_registration" ? (
                <Badge variant="secondary" className="bg-indigo-100 text-indigo-700">Vehicle Registration</Badge>
              ) : (
                <Badge variant="secondary" className="bg-blue-100 text-blue-700">Account</Badge>
              )
            }
          </div>

          <div className="flex gap-4">
            {(request.doc_urls && request.doc_urls.length > 0 ? request.doc_urls : [request.doc_url])
              .filter(Boolean)
              .map((docUrl, idx) => {
                let docName = "Document";
                
                // Determine document name based on type and content
                if (request.doc_type === "vehicle_registration") {
                  // Vehicle registration documents are always in this order: [original_receipt, certificate_of_registration, additional_document]
                  if (idx === 0) docName = "Original Receipt";
                  else if (idx === 1) docName = "Certificate of Registration";
                  else if (idx === 2) docName = "Additional Document";
                  else docName = `Document ${idx + 1}`;
                } else if (request.doc_type === "business_license") {
                  // Business permit verification documents
                  if (idx === 0) docName = "Business Permit";
                  else if (idx === 1) docName = "Business Registration";
                  else if (idx === 2) docName = "Additional Business Document";
                  else docName = `Business Document ${idx + 1}`;
                } else if (request.doc_type === "driver_license") {
                  // Driver's license verification documents
                  if (idx === 0) docName = "Driver's License (Front)";
                  else if (idx === 1) docName = "Driver's License (Back)";
                  else docName = `Additional Document ${idx + 1}`;
                } else if (request.doc_type === "passport") {
                  // Passport verification documents
                  if (idx === 0) docName = "Passport (Front)";
                  else if (idx === 1) docName = "Passport (Back)";
                  else docName = `Additional Document ${idx + 1}`;
                } else if (request.doc_type === "id_card") {
                  // National ID verification documents
                  if (idx === 0) docName = "National ID (Front)";
                  else if (idx === 1) docName = "National ID (Back)";
                  else docName = `Additional Document ${idx + 1}`;
                } else {
                  // Generic verification documents
                  if (idx === 0) docName = "Primary Document";
                  else if (idx === 1) docName = "Secondary Document";
                  else docName = `Document ${idx + 1}`;
                }
                
                return (
                  <div
                    key={`${docUrl}-${idx}`}
                    className="border border-gray-200 rounded-lg p-3 cursor-pointer hover:bg-gray-50 transition-colors"
                    onClick={() => openImage(docUrl)}
                  >
                    <div className="w-16 h-16 relative mb-2">
                      <img
                        src={getImageSrc(docUrl) || "/placeholder.svg"}
                        alt={docName}
                        className="object-cover rounded w-16 h-16"
                      />
                    </div>
                    <div className="text-xs text-gray-600">
                      <div className="font-medium">{docName}</div>
                    </div>
                  </div>
                );
              })}
            
            {/* Show message when no documents */}
            {(!request.doc_urls || request.doc_urls.length === 0) && !request.doc_url && (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <p className="text-sm text-gray-600">
                  {request.doc_type === "vehicle_registration" 
                    ? "No documents uploaded for this vehicle registration."
                    : request.doc_type === "business_license"
                    ? "No business permit documents uploaded for this verification request."
                    : request.doc_type === "driver_license"
                    ? "No driver's license documents uploaded for this verification request."
                    : request.doc_type === "passport"
                    ? "No passport documents uploaded for this verification request."
                    : request.doc_type === "id_card"
                    ? "No national ID documents uploaded for this verification request."
                    : "No documents uploaded for this verification request."}
                </p>
              </div>
            )}
          </div>

          {request.status === "pending" && (
            <div className="flex gap-3 pt-4 border-t border-gray-200">
              <Button onClick={handleApprove} className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-6">
                <CheckCircle className="h-4 w-4 mr-2" />
                Approve
              </Button>
              <Button
                variant="outline"
                onClick={handleReject}
                className="text-gray-700 border-gray-300 hover:bg-gray-50 rounded-full px-6 bg-transparent"
              >
                <XCircle className="h-4 w-4 mr-2" />
                Reject
              </Button>
            </div>
          )}

          {request.notes && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <h3 className="text-sm font-medium text-gray-900 mb-2">Review Notes</h3>
              <p className="text-sm text-gray-700">{request.notes}</p>
              {request.reviewed_at && (
                <p className="text-xs text-gray-500 mt-2">
                  Reviewed on {new Date(request.reviewed_at).toLocaleDateString()} by{" "}
                  {request.reviewed_by_name || request.reviewed_by}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {selectedImage && (
        <div
          className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4"
          onClick={closeImage}
        >
          <div className="relative max-w-4xl max-h-full">
            <img
              src={getImageSrc(selectedImage) || "/placeholder.svg"}
              alt="Document"
              className="max-w-full max-h-full object-contain"
            />
            <Button
              variant="ghost"
              size="sm"
              className="absolute top-4 right-4 text-white hover:bg-white/20"
              onClick={closeImage}
            >
              ✕
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
