import { useEffect, useRef, useState, useCallback } from 'react';
import useStore from '../store/useStore';
import { isLocalToken } from '../services/localAuth';

export function useWebSocket(projectId) {
  const [messages, setMessages] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const wsRef = useRef(null);
  const tokenRef = useRef(null);
  const token = useStore((state) => state.token);

  // Keep tokenRef in sync without causing reconnects
  useEffect(() => {
    tokenRef.current = token;
  }, [token]);

  const connect = useCallback(() => {
    if (!projectId || !tokenRef.current || isLocalToken(tokenRef.current)) return;
    // Don't open a second connection if one is already open or connecting
    if (wsRef.current && (wsRef.current.readyState === WebSocket.OPEN || wsRef.current.readyState === WebSocket.CONNECTING)) return;

    const wsUrl =
      localStorage.getItem('buildx-custom-ws-url') ||
      import.meta.env.VITE_WS_URL ||
      'ws://localhost:8000';
    const ws = new WebSocket(`${wsUrl}/ws/projects/${projectId}/agents/?token=${tokenRef.current}`);

    ws.onopen = () => {
      console.log('WebSocket Connected');
      setIsConnected(true);
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        setMessages((prev) => [...prev, data]);
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error);
      }
    };

    ws.onclose = () => {
      console.log('WebSocket Disconnected');
      setIsConnected(false);
    };

    ws.onerror = (err) => {
      console.error('WebSocket error:', err);
    };

    wsRef.current = ws;
  }, [projectId]); // Only reconnect when projectId changes, not on token refresh

  useEffect(() => {
    connect();
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [connect]);

  const sendMessage = useCallback((type, payload) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type, ...payload }));
    } else {
      console.error('WebSocket is not connected');
    }
  }, []);

  return { messages, isConnected, sendMessage, setMessages };
}
