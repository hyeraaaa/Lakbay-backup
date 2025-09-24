"use client"

import type React from "react"

import { useState, useEffect, useMemo } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Upload, Loader2 } from "lucide-react"
import { registrationService, type RegistrationData } from "@/services/registrationService"

interface DocumentUploadDialogProps {
  children?: React.ReactNode
  vehicleId: number
  onAlert?: (message: string, variant: "default" | "destructive" | "success" | "warning" | "info") => void
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

export function DocumentUploadDialog({ children, vehicleId, onAlert, open, onOpenChange }: DocumentUploadDialogProps) {
  const isControlled = useMemo(() => typeof open === "boolean" && typeof onOpenChange === "function", [open, onOpenChange])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const dialogOpen = isControlled ? (open as boolean) : isDialogOpen
  const setDialogOpen = isControlled ? (onOpenChange as (o: boolean) => void) : setIsDialogOpen
  const [originalReceipt, setOriginalReceipt] = useState<File | null>(null)
  const [certificateOfRegistration, setCertificateOfRegistration] = useState<File | null>(null)
  const [originalReceiptPreview, setOriginalReceiptPreview] = useState<string | null>(null)
  const [certificatePreview, setCertificatePreview] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (originalReceipt && originalReceipt.type.startsWith("image/")) {
      const url = URL.createObjectURL(originalReceipt)
      setOriginalReceiptPreview(url)
      return () => URL.revokeObjectURL(url)
    } else {
      setOriginalReceiptPreview(null)
    }
  }, [originalReceipt])

  useEffect(() => {
    if (certificateOfRegistration && certificateOfRegistration.type.startsWith("image/")) {
      const url = URL.createObjectURL(certificateOfRegistration)
      setCertificatePreview(url)
      return () => URL.revokeObjectURL(url)
    } else {
      setCertificatePreview(null)
    }
  }, [certificateOfRegistration])

  const showAlert = (message: string, variant: "default" | "destructive" | "success" | "warning" | "info" = "default") => {
    if (onAlert) {
      onAlert(message, variant)
    }
  }

  const handleSubmitDocuments = async () => {
    if (!originalReceipt || !certificateOfRegistration) {
      showAlert("Please select both required documents", "destructive")
      return
    }

    setIsSubmitting(true)
    try {
      const registrationData: RegistrationData = {
        vehicleId,
        originalReceipt,
        certificateOfRegistration,
      }

      const response = await registrationService.submitRegistration(registrationData)
      
      showAlert(response.message || "Documents submitted successfully!", "success")
      setDialogOpen(false)
      resetForm()
    } catch (error) {
      console.error("Error submitting documents:", error)
      showAlert(error instanceof Error ? error.message : "Failed to submit documents", "destructive")
    } finally {
      setIsSubmitting(false)
    }
  }

  const resetForm = () => {
    setOriginalReceipt(null)
    setCertificateOfRegistration(null)
    setOriginalReceiptPreview(null)
    setCertificatePreview(null)
  }

  const handleCancel = () => {
    setDialogOpen(false)
    resetForm()
  }

  return (
    <>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        {children ? <DialogTrigger asChild>{children}</DialogTrigger> : null}
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Submit Required Documents</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <div className="space-y-2">
              <Label htmlFor="original-receipt">Original Receipt</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="original-receipt"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => setOriginalReceipt(e.target.files?.[0] || null)}
                  className="flex-1"
                  disabled={isSubmitting}
                />
                <Upload className="h-4 w-4 text-muted-foreground" />
              </div>
              {originalReceipt && <p className="text-sm text-muted-foreground">Selected: {originalReceipt.name}</p>}
              {originalReceiptPreview && (
                <div className="mt-2">
                  <img
                    src={originalReceiptPreview || "/placeholder.svg"}
                    alt="Original receipt preview"
                    className="w-full max-h-48 object-contain rounded-md border bg-gray-50"
                  />
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="certificate-registration">Certificate of Registration</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="certificate-registration"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => setCertificateOfRegistration(e.target.files?.[0] || null)}
                  className="flex-1"
                  disabled={isSubmitting}
                />
                <Upload className="h-4 w-4 text-muted-foreground" />
              </div>
              {certificateOfRegistration && (
                <p className="text-sm text-muted-foreground">Selected: {certificateOfRegistration.name}</p>
              )}
              {certificatePreview && (
                <div className="mt-2">
                  <img
                    src={certificatePreview || "/placeholder.svg"}
                    alt="Certificate of registration preview"
                    className="w-full max-h-48 object-contain rounded-md border bg-gray-50"
                  />
                </div>
              )}
            </div>

            <div className="flex gap-2 pt-4">
              <Button variant="outline" onClick={handleCancel} className="flex-1" disabled={isSubmitting}>
                Cancel
              </Button>
              <Button
                onClick={handleSubmitDocuments}
                disabled={!originalReceipt || !certificateOfRegistration || isSubmitting}
                className="flex-1"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit Documents"
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
