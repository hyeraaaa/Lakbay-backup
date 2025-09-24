"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Upload, FileText, X } from "lucide-react"

interface BusinessPermitUploadProps {
  onSubmit: (file: File, garageLocationName: string) => void
  isSubmitting?: boolean
}

export const BusinessPermitUpload = ({ onSubmit, isSubmitting = false }: BusinessPermitUploadProps) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [dragActive, setDragActive] = useState(false)
  const [province, setProvince] = useState("")
  const [city, setCity] = useState("")
  const [barangay, setBarangay] = useState("")
  const [isLocating, setIsLocating] = useState(false)
  const [locateError, setLocateError] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0]
      if (file.type.startsWith("image/")) {
        setSelectedFile(file)
      }
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0])
    }
  }

  const handleSubmit = () => {
    const p = province.trim()
    const c = city.trim()
    const b = barangay.trim()
    if (selectedFile && p && c && b) {
      const combined = `${b}, ${c}, ${p}`
      onSubmit(selectedFile, combined)
    }
  }

  const removeFile = () => {
    setSelectedFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <FileText className="h-5 w-5 mr-2" />
          Upload Business Permit
        </CardTitle>
        <CardDescription>Upload a clear photo of your valid business permit to become a host</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>Garage Location</Label>
          <div className="flex gap-2">
            <Input
              id="province"
              placeholder="Province"
              value={province}
              onChange={(e) => setProvince(e.target.value)}
            />
            <Input
              id="city"
              placeholder="City / Municipality"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
            <Input
              id="barangay"
              placeholder="Barangay"
              value={barangay}
              onChange={(e) => setBarangay(e.target.value)}
            />
            <Button
              type="button"
              variant="secondary"
              onClick={async () => {
                setLocateError("")
                if (!('geolocation' in navigator)) {
                  setLocateError('Geolocation not supported by your browser')
                  return
                }
                setIsLocating(true)
                try {
                  const reverseGeocode = async (lat: number, lon: number) => {
                    try {
                      const params = new URLSearchParams({
                        lat: String(lat),
                        lon: String(lon),
                        format: 'json',
                        addressdetails: '1',
                        countrycodes: 'ph',
                        zoom: '14',
                        'accept-language': 'en-PH',
                      })
                      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?${params.toString()}`)
                      if (!res.ok) return false
                      const data = await res.json()
                      const addr = data?.address as Record<string, string> | undefined
                      if (!addr) return false
                      const barangayX = addr.barangay || addr.suburb || addr.neighbourhood || addr.village || addr.quarter
                      const cityValX = addr.city || addr.town || addr.municipality || addr.city_district || addr.state_district
                      const provinceValX = addr.state || addr.county || addr.region
                      if (provinceValX) setProvince(provinceValX)
                      if (cityValX) setCity(cityValX)
                      if (barangayX) setBarangay(barangayX)
                      if (!provinceValX && !cityValX && !barangayX) {
                        setProvince("")
                        setCity("")
                        setBarangay("")
                      }
                      return true
                    } catch {
                      return false
                    }
                  }

                  // Seed with a high-accuracy single reading
                  let seed: GeolocationPosition | null = null
                  try {
                    seed = await new Promise((resolve, reject) => {
                      navigator.geolocation.getCurrentPosition(resolve, reject, {
                        enableHighAccuracy: true,
                        timeout: 12000,
                        maximumAge: 0,
                      })
                    })
                  } catch {}

                  let best: GeolocationPosition | null = seed
                  if (seed) {
                    await reverseGeocode(seed.coords.latitude, seed.coords.longitude)
                    if (typeof seed.coords.accuracy === 'number' && seed.coords.accuracy > 100) {
                      setLocateError('Location may be approximate. Waiting for a better fix...')
                    }
                  }

                  // Refine for up to 12s using watchPosition
                  await new Promise<void>((resolve) => {
                    const stop = (id: number | null, timeoutId: number | null) => {
                      try { if (id != null) navigator.geolocation.clearWatch(id) } catch {}
                      if (timeoutId != null) clearTimeout(timeoutId)
                    }
                    const timeoutId = window.setTimeout(async () => {
                      stop(watchId, timeoutId)
                      resolve()
                    }, 12000)
                    const watchId = navigator.geolocation.watchPosition(async (pos) => {
                      const acc = pos.coords.accuracy ?? Infinity
                      const bestAcc = best?.coords.accuracy ?? Infinity
                      if (!best || acc < bestAcc) {
                        best = pos
                        await reverseGeocode(pos.coords.latitude, pos.coords.longitude)
                        if (acc <= 50) {
                          setLocateError("")
                        }
                      }
                      if (acc <= 25) {
                        stop(watchId, timeoutId)
                        resolve()
                      }
                    }, () => {
                      stop(watchId, timeoutId)
                      resolve()
                    }, { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 })
                  })
                } catch (err) {
                  const msg = err instanceof Error ? err.message : 'Failed to get your location'
                  setLocateError(msg)
                } finally {
                  setIsLocating(false)
                }
              }}
              disabled={isLocating}
            >
              {isLocating ? 'Locating…' : 'Use current location'}
            </Button>
          </div>
          {locateError && (
            <p className="text-sm text-destructive">{locateError}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="business-permit">Business Permit Document</Label>
          <div
            className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors
              ${dragActive ? "border-primary bg-primary/5" : "border-muted-foreground/25"}
              ${selectedFile ? "bg-muted/50" : "hover:bg-muted/50"}
            `}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <Input
              ref={fileInputRef}
              id="business-permit"
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
            />

            {selectedFile ? (
              <div className="flex items-center justify-center space-x-2">
                <FileText className="h-8 w-8 text-primary" />
                <div className="text-left">
                  <p className="font-medium">{selectedFile.name}</p>
                  <p className="text-sm text-muted-foreground">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation()
                    removeFile()
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                <Upload className="h-8 w-8 mx-auto text-muted-foreground" />
                <div>
                  <p className="font-medium">Click to upload or drag and drop</p>
                  <p className="text-sm text-muted-foreground">PNG, JPG, JPEG, or WEBP (max 10MB)</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="bg-muted p-4 rounded-lg">
          <h4 className="font-medium mb-2">Requirements:</h4>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• Valid business permit or license</li>
            <li>• Image must be clear and well-lit</li>
            <li>• All text and details must be clearly readable</li>
            <li>• Document should not be expired</li>
          </ul>
        </div>

        <Button onClick={handleSubmit} disabled={!selectedFile || !province.trim() || !city.trim() || !barangay.trim() || isSubmitting} className="w-full">
          {isSubmitting ? "Submitting..." : "Submit Application"}
        </Button>
      </CardContent>
    </Card>
  )
}
