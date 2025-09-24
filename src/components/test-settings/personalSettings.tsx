"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Edit, X, Check } from "lucide-react"
import { useUserProfile } from "@/hooks/Profile/useProfile"
import { PersonalSettingsSkeleton } from "@/components/test-settings/settingsSkeletons"
import { useEffect, useState } from "react"
import { ConfirmationDialog } from "@/components/confirmation-dialog/confimationDialog"
import { useNotification } from "@/components/NotificationProvider"

export function PersonalSettings() {
  const [confirmOpen, setConfirmOpen] = useState(false)
  const {
    user,
    isLoading,
    isSaving,
    error,
    success,
    formData,
    profileData,
    isEditMode,
    shouldShowSkeleton,
    handleInputChange,
    handleSubmit,
    handleCancelEdit,
    setIsEditMode,
    setError,
    setSuccess,
  } = useUserProfile()

  const { success: notifySuccess, error: notifyError } = useNotification()

  useEffect(() => {
    if (error) {
      notifyError(error)
      setError("")
    }
  }, [error, notifyError, setError])

  useEffect(() => {
    if (success) {
      notifySuccess(success)
      setSuccess("")
    }
  }, [success, notifySuccess, setSuccess])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setConfirmOpen(true)
  }

  const handleCancel = () => {
    handleCancelEdit()
  }

  if (shouldShowSkeleton) {
    return <PersonalSettingsSkeleton />
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Personal Information</CardTitle>
            <CardDescription>Update your contact and address information</CardDescription>
          </div>
          {!isEditMode ? (
            <Button onClick={() => setIsEditMode(true)} variant="outline" size="sm">
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button onClick={handleCancel} variant="outline" size="sm">
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Button>
              <Button onClick={handleSave} disabled={isSaving} size="sm">
                <Check className="h-4 w-4 mr-2" />
                {isSaving ? "Saving..." : "Save"}
              </Button>
            </div>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number</Label>
            <Input
              id="phone"
              name="phone"
              value={formData.phone || ""}
              onChange={handleInputChange}
              placeholder={formData.phone ? "Enter your phone number" : "Enter your phone number (e.g., 09XXXXXXXXX or +639XXXXXXXXX)"}
              className={`max-w-md ${!isEditMode ? "bg-muted" : ""}`}
              readOnly={!isEditMode}
            />
            {!formData.phone && (
              <p className="text-xs text-muted-foreground">
                Phone number is optional. You can add a Philippine mobile number if you'd like.
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="addressLine1">Address Line 1</Label>
            <Input
              id="addressLine1"
              name="address_line1"
              value={formData.address_line1}
              onChange={handleInputChange}
              placeholder="Enter your street address"
              readOnly={!isEditMode}
              className={!isEditMode ? "bg-muted" : ""}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="addressLine2">Address Line 2</Label>
            <Input
              id="addressLine2"
              name="address_line2"
              value={formData.address_line2}
              onChange={handleInputChange}
              placeholder="Apartment, suite, etc. (optional)"
              readOnly={!isEditMode}
              className={!isEditMode ? "bg-muted" : ""}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="city">City</Label>
              <Input
                id="city"
                name="city"
                value={formData.city}
                onChange={handleInputChange}
                placeholder="Enter your city"
                readOnly={!isEditMode}
                className={!isEditMode ? "bg-muted" : ""}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="state">State/Province</Label>
              <Input
                id="state"
                name="state"
                value={formData.state}
                onChange={handleInputChange}
                placeholder="Enter your state"
                readOnly={!isEditMode}
                className={!isEditMode ? "bg-muted" : ""}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="postalCode">Postal Code</Label>
            <Input
              id="postalCode"
              name="postal_code"
              value={formData.postal_code}
              onChange={handleInputChange}
              placeholder="Enter postal code"
              className={`max-w-md ${!isEditMode ? "bg-muted" : ""}`}
              readOnly={!isEditMode}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="country">Country</Label>
            <Input
              id="country"
              name="country"
              value={formData.country}
              onChange={handleInputChange}
              placeholder="Enter your country"
              className={`max-w-md ${!isEditMode ? "bg-muted" : ""}`}
              readOnly={!isEditMode}
            />
          </div>
        </CardContent>
      </Card>
      <ConfirmationDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Save changes?"
        description="This will update your personal information. Proceed?"
        confirmText="Save"
        cancelText="Cancel"
        variant="default"
        onConfirm={async () => {
          try {
            await handleSubmit({ preventDefault: () => {} } as unknown as React.FormEvent)
            setIsEditMode(false)
          } catch (error) {
            console.error("Error saving settings:", error)
          }
        }}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  )
}
