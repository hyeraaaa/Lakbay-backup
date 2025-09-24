import React from 'react';

export interface ChatMessageItem {
  message_id: number;
  session_id: number;
  user_id?: number | null;
  sender: 'user' | 'ai' | 'admin';
  message: string;
  created_at: string;
}

type SessionId = number;

export const useMessages = (selectedSessionId: SessionId | null, aiSocketRef: React.RefObject<any>, aiConnected: boolean) => {
  const [messages, setMessages] = React.useState<ChatMessageItem[]>([]);
  const [isLoadingMessages, setIsLoadingMessages] = React.useState(false);
  const [isUserTyping, setIsUserTyping] = React.useState(false);
  const lastMessageIdRef = React.useRef<number | null>(null);
  const selectedSessionIdRef = React.useRef<SessionId | null>(null);
  const messagesContainerRef = React.useRef<HTMLDivElement | null>(null);
  const messagesEndRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    selectedSessionIdRef.current = selectedSessionId;
  }, [selectedSessionId]);

  // Join/leave selected session room as admin
  React.useEffect(() => {
    if (!aiSocketRef.current || !aiConnected) return;

    if (selectedSessionId != null) {
      aiSocketRef.current.emit('admin_join_session', { sessionId: selectedSessionId });
    }

    return () => {
      if (selectedSessionId != null && aiSocketRef.current) {
        aiSocketRef.current.emit('admin_leave_session', { sessionId: selectedSessionId });
      }
    };
  }, [selectedSessionId, aiConnected, aiSocketRef]);

  // Load messages via socket when selecting a session
  React.useEffect(() => {
    if (!selectedSessionId || !aiSocketRef.current) return;
    setIsLoadingMessages(true);
    setMessages([]);
    lastMessageIdRef.current = null;
    // Joining will trigger admin_joined_session -> history request
    // As a fallback, also request history directly if already joined
    aiSocketRef.current.emit('admin_request_history', { sessionId: selectedSessionId });
  }, [selectedSessionId, aiSocketRef]);

  // Handle message history and typing indicators from socket
  React.useEffect(() => {
    if (!aiSocketRef.current) return;

    const onMessageHistory = (payload: any) => {
      if (!selectedSessionId) return;
      if (payload?.session_id !== selectedSessionId || !Array.isArray(payload?.messages)) return;

      const incoming = payload.messages as ChatMessageItem[];
      setMessages(prev => {
        const existingIds = new Set(prev.map(m => m.message_id));
        const merged = [...prev, ...incoming.filter(m => !existingIds.has(m.message_id))];
        return merged;
      });
      if (incoming.length) {
        lastMessageIdRef.current = incoming[incoming.length - 1].message_id;
      }
      setIsLoadingMessages(false);
    };

    const onNewMessage = (payload: any) => {
      const currentSessionId = selectedSessionIdRef.current;
      if (!currentSessionId) return;
      if (payload?.session_id === currentSessionId) {
        // Any incoming user message should hide the typing bubble immediately
        if (payload?.sender === 'user') {
          setIsUserTyping(false);
        }
        setMessages(prev => [...prev, {
          message_id: payload.message_id,
          session_id: payload.session_id,
          user_id: payload.user_id ?? null,
          sender: payload.sender,
          message: payload.message,
          created_at: payload.created_at || new Date().toISOString(),
        }]);
        lastMessageIdRef.current = payload.message_id;
      }
    };

    const onAdminMessage = (payload: any) => {
      const currentSessionId = selectedSessionIdRef.current;
      if (!currentSessionId) return;
      if (payload?.session_id === currentSessionId) {
        setMessages(prev => [...prev, {
          message_id: payload.message_id,
          session_id: payload.session_id,
          user_id: null,
          sender: 'admin',
          message: payload.message,
          created_at: payload.created_at || new Date().toISOString(),
        }]);
        lastMessageIdRef.current = payload.message_id;
      }
    };

    const onAdminJoined = (payload: any) => {
      const currentSessionId = selectedSessionIdRef.current;
      if (!currentSessionId) return;
      if (payload?.sessionId === currentSessionId) {
        // After join confirmed, request history to avoid race
        aiSocketRef.current.emit('admin_request_history', { sessionId: currentSessionId, sinceMessageId: lastMessageIdRef.current ?? undefined });
      }
    };

    const onUserTyping = (payload: any) => {
      const currentSessionId = selectedSessionIdRef.current;
      if (!currentSessionId) return;
      if (payload?.sessionId === currentSessionId) {
        setIsUserTyping(Boolean(payload.isTyping));
      }
    };

    aiSocketRef.current.on('message_history', onMessageHistory);
    aiSocketRef.current.on('new_message', onNewMessage);
    aiSocketRef.current.on('admin_message', onAdminMessage);
    aiSocketRef.current.on('admin_joined_session', onAdminJoined);
    aiSocketRef.current.on('user_typing', onUserTyping);

    return () => {
      aiSocketRef.current?.off('message_history', onMessageHistory);
      aiSocketRef.current?.off('new_message', onNewMessage);
      aiSocketRef.current?.off('admin_message', onAdminMessage);
      aiSocketRef.current?.off('admin_joined_session', onAdminJoined);
      aiSocketRef.current?.off('user_typing', onUserTyping);
    };
  }, [selectedSessionId, aiSocketRef]);

  // Auto-scroll to bottom on new messages, typing, or when loading completes
  React.useEffect(() => {
    // Use container scroll for pixel-perfect bottom alignment
    if (messagesContainerRef.current) {
      const container = messagesContainerRef.current;
      // Defer to next frame to ensure DOM has painted
      requestAnimationFrame(() => {
        container.scrollTop = container.scrollHeight;
      });
      return;
    }
    // Fallback to end-ref scrolling if container ref isn't attached
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages, isLoadingMessages, selectedSessionId, isUserTyping]);

  const sendAdminMessage = React.useCallback((message: string) => {
    if (!selectedSessionId || !aiSocketRef.current) return;
    aiSocketRef.current.emit('admin_send_message', { sessionId: selectedSessionId, message });
  }, [selectedSessionId, aiSocketRef]);

  return {
    messages,
    isLoadingMessages,
    messagesContainerRef,
    messagesEndRef,
    sendAdminMessage,
    isUserTyping,
  };
};
