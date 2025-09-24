"use client"

import React, { createContext, useCallback, useContext, useMemo, useState } from "react"
import AnimatedAlert from "@/components/ui/AnimatedAlert"

type NotificationType = "success" | "error" | "info"

interface Notification {
  id: string
  message: string
  type: NotificationType
}

interface NotificationContextValue {
  addNotification: (message: string, type?: NotificationType) => void
  removeNotification: (id: string) => void
  success: (message: string) => void
  error: (message: string) => void
  info: (message: string) => void
}

const NotificationContext = createContext<NotificationContextValue | undefined>(undefined)

interface NotificationProviderProps {
  children: React.ReactNode
}

export const NotificationProvider: React.FC<NotificationProviderProps> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>([])

  const removeNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id))
  }, [])

  const addNotification = useCallback((message: string, type: NotificationType = "info") => {
    const id = Math.random().toString(36).slice(2)
    const notification: Notification = { id, message, type }
    setNotifications(prev => [...prev, notification])

    // Auto-remove after 5s as a fallback; AnimatedAlert will also call onClose
    const timeout = setTimeout(() => removeNotification(id), 5000)
    // Best-effort cleanup if removed early
    return () => clearTimeout(timeout)
  }, [removeNotification])

  const ctxValue = useMemo<NotificationContextValue>(() => ({
    addNotification,
    removeNotification,
    success: (message: string) => addNotification(message, "success"),
    error: (message: string) => addNotification(message, "error"),
    info: (message: string) => addNotification(message, "info"),
  }), [addNotification, removeNotification])

  return (
    <NotificationContext.Provider value={ctxValue}>
      {children}
      {notifications.map(notification => (
        <AnimatedAlert
          key={notification.id}
          message={notification.message}
          variant={notification.type === "error" ? "destructive" : notification.type}
          position="bottom-right"
          autoClose={true}
          autoCloseDelay={5000}
          onClose={() => removeNotification(notification.id)}
          className="mb-2"
        />
      ))}
    </NotificationContext.Provider>
  )
}

export const useNotification = (): NotificationContextValue => {
  const ctx = useContext(NotificationContext)
  if (!ctx) {
    throw new Error("useNotification must be used within a NotificationProvider")
  }
  return ctx
}
