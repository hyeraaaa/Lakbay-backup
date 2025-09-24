"use client"

import type React from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Plus, Upload, Loader2 } from "lucide-react"
import type { VehicleFormData } from "@/hooks/cars/useAddCars"
import {
  useAddCarDialog,
  carTypes,
  transmissionTypes,
  fuelTypes,
  codingDays,
  availableFeatures,
} from "@/hooks/cars/useAddCarDialog"

interface AddCarDialogProps {
  onSubmit: (formData: VehicleFormData) => Promise<void>
  isLoading: boolean
  onAlert?: (message: string, variant: "default" | "destructive" | "success" | "warning" | "info") => void
}

export function AddCarDialog({ onSubmit, isLoading, onAlert }: AddCarDialogProps) {
  const {
    open,
    setOpen,
    formData,
    errors,
    setField,
    handleSubmit,
    updateField,
    handleFeatureChange,
    handleImageUpload,
  } = useAddCarDialog({ onSubmit, onAlert })

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg" className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg">
          <Plus className="h-6 w-6" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Car</DialogTitle>
          <DialogDescription>Fill in the details to add a new car to your fleet.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="brand">Brand</Label>
              <Input
                id="brand"
                value={formData.brand}
                onChange={(e) => setField("brand", e.target.value)}
                placeholder="e.g., Toyota, Honda, BMW"
                aria-invalid={!!errors.brand}
              />
              {errors.brand && <p className="text-xs text-destructive mt-1">{errors.brand}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="model">Model</Label>
              <Input
                id="model"
                value={formData.model}
                onChange={(e) => setField("model", e.target.value)}
                placeholder="e.g., Fortuner, Civic, X5"
                aria-invalid={!!errors.model}
              />
              {errors.model && <p className="text-xs text-destructive mt-1">{errors.model}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">Car Type</Label>
            <Select value={formData.type} onValueChange={(value) => setField("type", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Choose car type" />
              </SelectTrigger>
              <SelectContent>
                {carTypes.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.type && <p className="text-xs text-destructive mt-1">{errors.type}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="plate_number">Plate Number</Label>
              <Input
              id="plate_number"
              value={formData.plate_number}
              onChange={(e) => setField("plate_number", e.target.value)}
              placeholder="e.g., ABC-1234"
              aria-invalid={!!errors.plate_number}
            />
            {errors.plate_number && <p className="text-xs text-destructive mt-1">{errors.plate_number}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setField("description", e.target.value)}
              placeholder="Describe your car's key features and ideal use cases (e.g., Spacious SUV perfect for family trips with excellent fuel economy)"
              aria-invalid={!!errors.description}
            />
            {errors.description && <p className="text-xs text-destructive mt-1">{errors.description}</p>}
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="year">Year</Label>
              <Input
                id="year"
                value={formData.year}
                onChange={(e) => setField("year", e.target.value)}
                placeholder="e.g., 2022"
                aria-invalid={!!errors.year}
              />
              {errors.year && <p className="text-xs text-destructive mt-1">{errors.year}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="seats">Seats</Label>
              <Input
                id="seats"
                value={formData.seats}
                onChange={(e) => setField("seats", e.target.value)}
                placeholder="e.g., 5 or 7"
                aria-invalid={!!errors.seats}
              />
              {errors.seats && <p className="text-xs text-destructive mt-1">{errors.seats}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="rate_per_day">Rate per Day</Label>
              <Input
                id="rate_per_day"
                value={formData.rate_per_day}
                onChange={(e) => setField("rate_per_day", e.target.value)}
                placeholder="e.g., 3500.00 (₱)"
                aria-invalid={!!errors.rate_per_day}
              />
              {errors.rate_per_day && <p className="text-xs text-destructive mt-1">{errors.rate_per_day}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="transmission">Transmission</Label>
            <Select value={formData.transmission} onValueChange={(value) => setField("transmission", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Choose transmission type" />
              </SelectTrigger>
              <SelectContent>
                {transmissionTypes.map((transmission) => (
                  <SelectItem key={transmission} value={transmission}>
                    {transmission.replace(/\b\w/g, (c) => c.toUpperCase())}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.transmission && <p className="text-xs text-destructive mt-1">{errors.transmission}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fuel_type">Fuel Type</Label>
              <Select value={formData.fuel_type} onValueChange={(value) => setField("fuel_type", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose fuel type" />
                </SelectTrigger>
                <SelectContent>
                  {fuelTypes.map((fuel) => (
                    <SelectItem key={fuel} value={fuel}>
                      {fuel.charAt(0).toUpperCase() + fuel.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.fuel_type && <p className="text-xs text-destructive mt-1">{errors.fuel_type}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="coding">Coding Day (optional)</Label>
              <Select value={formData.coding || "NONE"} onValueChange={(value) => updateField("coding", value === "NONE" ? "" : value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select coding day" />
                </SelectTrigger>
                <SelectContent>
                  {codingDays.map((day) => (
                    <SelectItem key={day} value={day}>
                      {day === "NONE" ? "None" : day.charAt(0) + day.slice(1).toLowerCase()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-3">
            <Label>Features</Label>
            <div className="grid grid-cols-2 gap-3">
              {availableFeatures.map((feature) => (
                <div key={feature} className="flex items-center space-x-2">
                  <Checkbox
                    id={feature}
                    checked={formData.features.includes(feature)}
                    onCheckedChange={(checked) => handleFeatureChange(feature, checked as boolean)}
                  />
                  <Label htmlFor={feature} className="text-sm font-normal">
                    {feature.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="images">Images</Label>
            <div className="flex items-center gap-2">
              <Input
                id="images"
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => handleImageUpload(e.target.files)}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => document.getElementById("images")?.click()}
                className="w-full"
              >
                <Upload className="h-4 w-4 mr-2" />
                Upload Images ({formData.images.length} selected)
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">JPG/PNG/GIF supported.</p>
            {formData.images.length > 0 && (
              <div className="grid grid-cols-3 gap-2 mt-3">
                {formData.images.slice(0, 3).map((file, index) => {
                  const imageUrl = URL.createObjectURL(file)
                  const isThirdImage = index === 2
                  const remainingCount = formData.images.length - 3

                  return (
                    <div key={index} className="relative aspect-square rounded-lg overflow-hidden bg-muted">
                      <img
                        src={imageUrl || "/placeholder.svg"}
                        alt={`Car image ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                      {isThirdImage && remainingCount > 0 && (
                        <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                          <span className="text-white font-semibold text-lg">+{remainingCount}</span>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Adding Car...
                </>
              ) : (
                "Add Car"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
