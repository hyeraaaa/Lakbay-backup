"use client"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Search, Filter, Archive, Trash2, Mail, Clock } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import Link from "next/link"
import { useVerificationRequests } from "@/hooks/account-verification/useFetchVerification"
import { encodeId } from "@/lib/idCodec"
import { useEffect, useState } from "react"
import VerificationRequestsSkeleton from "@/components/verification-requests/VerificationRequestsSkeleton"

const VerificationInbox = () => {
  const {
    filteredRequests,
    loading,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    selectedItems,
    toggleSelection,
    selectAll,
  } = useVerificationRequests()

  const [readItems, setReadItems] = useState<Set<string>>(new Set())

  useEffect(() => {
    try {
      const saved = localStorage.getItem("verification_read_ids")
      if (saved) {
        const arr = JSON.parse(saved) as string[]
        setReadItems(new Set(arr))
      }
    } catch {}
  }, [])

  const markAsRead = (id: string) => {
    setReadItems((prev) => {
      if (prev.has(id)) return prev
      const next = new Set(prev)
      next.add(id)
      try {
        localStorage.setItem("verification_read_ids", JSON.stringify(Array.from(next)))
      } catch {}
      return next
    })
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))

    if (diffInHours < 1) return "Just now"
    if (diffInHours < 24) return `${diffInHours}h ago`
    if (diffInHours < 48) return "Yesterday"
    return date.toLocaleDateString()
  }

  if (loading) {
    return <VerificationRequestsSkeleton />
  }

  return (
    <div className="flex bg-background">
        <div className="flex-1 min-h-0 flex flex-col">
          <header className="border-b border-border bg-card px-6 py-3">
            <div className="flex items-center justify-end">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <Input
                    placeholder="Search requests..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 w-64"
                  />
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm">
                      <Filter className="h-4 w-4 mr-2" />
                      Filter
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => setStatusFilter("all")}>All Requests</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setStatusFilter("pending")}>Pending Only</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setStatusFilter("approved")}>Approved Only</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setStatusFilter("rejected")}>Rejected Only</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </header>

          <div className="border-b border-border bg-card px-6 py-2">
            <div className="flex items-center gap-4">
              <Checkbox
                checked={selectedItems.size === filteredRequests.length && filteredRequests.length > 0}
                onCheckedChange={selectAll}
              />
              {selectedItems.size > 0 && (
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm">
                    <Archive className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Mail className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Clock className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-auto">
            <div>
              {filteredRequests.map((request) => (
                <Link
                  prefetch={false}
                  key={request.verification_id}
                  href={`/admin/verification-requests/request-body/${encodeId(request.verification_id)}`}
                >
                  <div
                    className={`flex items-center gap-3 px-6 py-2 hover:shadow-sm hover:bg-muted/30 cursor-pointer group border-b border-border ${readItems.has(request.verification_id) ? "" : "bg-[whitesmoke]"}`}
                    onClick={() => markAsRead(request.verification_id)}
                  >
                    <div className="flex items-center gap-3" onClick={(e) => e.preventDefault()}>
                      <Checkbox
                        checked={selectedItems.has(request.verification_id)}
                        onCheckedChange={() => toggleSelection(request.verification_id)}
                      />
                    </div>

                    <div className="flex items-center gap-4 flex-1 min-w-0">
                      <div className="font-medium text-sm text-foreground w-40 truncate">
                        {request.user?.name || `User ${request.user_id}`}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground truncate">
                            {request.doc_type === "business_license"
                              ? "Business Permit Verification Request"
                              : request.doc_type === "vehicle_registration"
                              ? "Vehicle Registration Request"
                              : "Account Verification Request"}
                          </span>
                          {request.status === "pending" && (
                            <div className="w-2 h-2 bg-red-500 rounded-full flex-shrink-0"></div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-3 flex-shrink-0">
                        <div className="text-xs text-muted-foreground">{formatDate(request.submitted_at)}</div>

                        <div
                          className="opacity-0 group-hover:opacity-100 flex items-center gap-1"
                          onClick={(e) => e.preventDefault()}
                        >
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <Archive className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <Mail className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <Clock className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
  )
}

export default VerificationInbox
