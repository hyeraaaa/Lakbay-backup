"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, X, CheckCircle, Info, AlertTriangle } from "lucide-react"

interface AnimatedAlertProps {
  message: string
  variant?: "destructive" | "default" | "success" | "warning" | "info"
  position?: "top-right" | "top-left" | "bottom-right" | "bottom-left"
  autoClose?: boolean
  autoCloseDelay?: number
  onClose?: () => void
  className?: string
}

const AnimatedAlert: React.FC<AnimatedAlertProps> = ({
  message,
  variant = "destructive",
  position = "bottom-right",
  autoClose = true,
  autoCloseDelay = 4000,
  onClose,
  className = "",
}) => {
  const [showAlert, setShowAlert] = useState(true)
  const [progress, setProgress] = useState(100)

  // Auto-close timer with progress bar
  useEffect(() => {
    if (autoClose && message) {
      const startTime = Date.now()
      const interval = setInterval(() => {
        const elapsed = Date.now() - startTime
        const remaining = Math.max(0, autoCloseDelay - elapsed)
        setProgress((remaining / autoCloseDelay) * 100)

        if (remaining === 0) {
          clearInterval(interval)
          setShowAlert(false)
          setTimeout(() => {
            onClose?.()
          }, 400)
        }
      }, 50)

      return () => clearInterval(interval)
    }
  }, [message, autoClose, autoCloseDelay, onClose])

  // Reset alert state when message changes
  useEffect(() => {
    if (message) {
      setShowAlert(true)
      setProgress(100)
    }
  }, [message])

  const handleCloseAlert = () => {
    setShowAlert(false)
    setTimeout(() => {
      onClose?.()
    }, 400)
  }

  const getPositionClasses = () => {
    switch (position) {
      case "top-right":
        return "top-1 right-1 sm:top-6 sm:right-6"
      case "top-left":
        return "top-1 left-1 sm:top-6 sm:left-6"
      case "bottom-left":
        return "bottom-1 left-1 sm:bottom-6 sm:left-6"
      case "bottom-right":
      default:
        return "bottom-1 right-1 sm:bottom-6 sm:right-6"
    }
  }

  const getSlideDirection = () => {
    switch (position) {
      case "top-right":
        return "slide-in-from-top-2"
      case "top-left":
        return "slide-in-from-top-2"
      case "bottom-left":
        return "slide-in-from-bottom-2"
      case "bottom-right":
      default:
        return "slide-in-from-bottom-2"
    }
  }

  const getVariantConfig = () => {
    switch (variant) {
      case "destructive":
        return {
          icon: AlertCircle,
          bgClass: "bg-gradient-to-r from-red-50 to-red-100/50 dark:from-red-950/50 dark:to-red-900/30",
          borderClass: "border-red-200 dark:border-red-800/50",
          iconClass: "text-red-600 dark:text-red-400",
          textClass: "text-red-800 dark:text-red-200",
          progressClass: "bg-red-500",
          progressBgClass: "bg-red-100/30 dark:bg-red-900/20",
          closeHoverClass: "hover:bg-red-200/50 dark:hover:bg-red-800/50",
        }
      case "success":
        return {
          icon: CheckCircle,
          bgClass: "bg-gradient-to-r from-green-50 to-emerald-100/50 dark:from-green-950/50 dark:to-green-900/30",
          borderClass: "border-green-200 dark:border-green-800/50",
          iconClass: "text-green-600 dark:text-green-400",
          textClass: "text-green-800 dark:text-green-200",
          progressClass: "bg-green-500",
          progressBgClass: "bg-green-100/30 dark:bg-green-900/20",
          closeHoverClass: "hover:bg-green-200/50 dark:hover:bg-green-800/50",
        }
      case "warning":
        return {
          icon: AlertTriangle,
          bgClass: "bg-gradient-to-r from-amber-50 to-yellow-100/50 dark:from-amber-950/50 dark:to-amber-900/30",
          borderClass: "border-amber-200 dark:border-amber-800/50",
          iconClass: "text-amber-600 dark:text-amber-400",
          textClass: "text-amber-800 dark:text-amber-200",
          progressClass: "bg-amber-500",
          progressBgClass: "bg-amber-100/30 dark:bg-amber-900/20",
          closeHoverClass: "hover:bg-amber-200/50 dark:hover:bg-amber-800/50",
        }
      case "info":
        return {
          icon: Info,
          bgClass: "bg-gradient-to-r from-blue-50 to-sky-100/50 dark:from-blue-950/50 dark:to-blue-900/30",
          borderClass: "border-blue-200 dark:border-blue-800/50",
          iconClass: "text-blue-600 dark:text-blue-400",
          textClass: "text-blue-800 dark:text-blue-200",
          progressClass: "bg-blue-500",
          progressBgClass: "bg-blue-100/30 dark:bg-blue-900/20",
          closeHoverClass: "hover:bg-blue-200/50 dark:hover:bg-blue-800/50",
        }
      default:
        return {
          icon: Info,
          bgClass: "bg-gradient-to-r from-gray-50 to-slate-100/50 dark:from-gray-950/50 dark:to-gray-900/30",
          borderClass: "border-gray-200 dark:border-gray-800/50",
          iconClass: "text-gray-600 dark:text-gray-400",
          textClass: "text-gray-800 dark:text-gray-200",
          progressClass: "bg-gray-500",
          progressBgClass: "bg-gray-100/30 dark:bg-gray-900/20",
          closeHoverClass: "hover:bg-gray-200/50 dark:hover:bg-gray-800/50",
        }
    }
  }

  if (!message) return null

  const config = getVariantConfig()
  const IconComponent = config.icon

  return (
    <div
      className={`fixed z-50 w-full max-w-[280px] sm:max-w-sm md:max-w-lg animate-in ${getSlideDirection()} duration-700 ease-out ${getPositionClasses()}`}
    >
      <Alert
        variant={variant === "destructive" ? "destructive" : "default"}
        className={`
          ${config.bgClass} ${config.borderClass} 
          backdrop-blur-sm border-2 shadow-2xl shadow-black/10 dark:shadow-black/30
          transition-all duration-400 ease-out transform-gpu
          ${showAlert ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-4 scale-95 pointer-events-none"} 
          ${className}
          relative overflow-hidden p-0 !grid-cols-1 !w-full min-w-0 sm:min-w-80
        `}
      >
        {autoClose && (
          <div className={`absolute bottom-0 left-0 right-0 h-1 ${config.progressBgClass}`}>
            <div
              className={`h-full ${config.progressClass} transition-all duration-75 ease-linear`}
              style={{ width: `${progress}%` }}
            />
          </div>
        )}

        <div className="flex items-start gap-1 sm:gap-2 md:gap-3 p-1.5 sm:p-3 md:p-4">
          <div className={`flex-shrink-0 ${config.iconClass}`}>
            <IconComponent className="h-3 w-3 sm:h-4 sm:w-4 md:h-5 md:w-5" />
          </div>

          <div className="flex-1 min-w-0">
            <AlertDescription className={`${config.textClass} text-[10px] sm:text-xs md:text-sm font-medium leading-tight sm:leading-relaxed m-0 p-0 !col-start-1 !w-full break-words`}>
              {message}
            </AlertDescription>
          </div>

          <button
            onClick={handleCloseAlert}
            className={`
              flex-shrink-0 p-0.5 sm:p-1 md:p-1.5 rounded-full transition-all duration-200 ease-out
              ${config.closeHoverClass} 
              hover:scale-110 active:scale-95
              focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-current
            `}
            aria-label="Close alert"
          >
            <X className={`h-2.5 w-2.5 sm:h-3 sm:w-3 md:h-4 md:w-4 ${config.iconClass}`} />
          </button>
        </div>
      </Alert>
    </div>
  )
}

export default AnimatedAlert
