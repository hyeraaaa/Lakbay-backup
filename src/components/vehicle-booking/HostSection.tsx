"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Star } from "lucide-react"
import { getImageUrl } from "@/lib/imageUtils"

type HostSectionProps = {
  hostFirstName?: string | null
  hostLastName?: string | null
  hostProfilePicture?: string | null
}

export default function HostSection({ hostFirstName, hostLastName, hostProfilePicture }: HostSectionProps) {
  return (
    <div className="border-t pt-6">
      <h3 className="font-semibold text-lg mb-4">Hosted by</h3>
      <div className="flex items-center gap-4">
        <Avatar className="h-12 w-12">
          <AvatarImage src={hostProfilePicture ? getImageUrl(hostProfilePicture) : "/placeholder.svg"} />
          <AvatarFallback>{(hostFirstName || "").charAt(0) || "H"}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-lg">{hostFirstName && hostLastName ? `${hostFirstName} ${hostLastName}` : "Host"}</span>
          </div>
        </div>
      </div>
    </div>
  )
}


