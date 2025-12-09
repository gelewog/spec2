// Custom hook for scraping session management
// Addresses session management and security issues identified in audit

import { useState, useEffect, useCallback, useRef } from 'react';
import { ScrapingSession, UseScrapingSessionReturn } from '../types';

const SESSION_LOCK_KEY = 'phonedb_scraper_session_lock';
const SESSION_HEARTBEAT_INTERVAL = 30000; // 30 seconds
const SESSION_TIMEOUT = 300000; // 5 minutes of inactivity

export function useScrapingSession(): UseScrapingSessionReturn {
  const [session, setSession] = useState<ScrapingSession | null>(null);
  const heartbeatRef = useRef<NodeJS.Timeout | null>(null);

  // Load session from localStorage on mount
  useEffect(() => {
    const storedSession = localStorage.getItem('scraping_session');
    if (storedSession) {
      try {
        const parsedSession = JSON.parse(storedSession);
        // Check if session is still valid (not expired)
        if (Date.now() - parsedSession.lastActivity < SESSION_TIMEOUT) {
          setSession(parsedSession);
        } else {
          // Clean up expired session
          localStorage.removeItem('scraping_session');
          localStorage.removeItem(SESSION_LOCK_KEY);
        }
      } catch (error) {
        console.warn('Failed to parse stored session:', error);
        localStorage.removeItem('scraping_session');
        localStorage.removeItem(SESSION_LOCK_KEY);
      }
    }
  }, []);

  const createSession = useCallback((sessionId: string) => {
    const newSession: ScrapingSession = {
      sessionId,
      startedAt: Date.now(),
      lastActivity: Date.now(),
      isOwner: true
    };

    setSession(newSession);
    localStorage.setItem('scraping_session', JSON.stringify(newSession));
    localStorage.setItem(SESSION_LOCK_KEY, sessionId);

    console.log('Created scraping session:', sessionId);
  }, []);

  const updateActivity = useCallback(() => {
    if (session) {
      const updatedSession = {
        ...session,
        lastActivity: Date.now()
      };
      setSession(updatedSession);
      localStorage.setItem('scraping_session', JSON.stringify(updatedSession));
    }
  }, [session]);

  const cleanupSession = useCallback(() => {
    if (heartbeatRef.current) {
      clearInterval(heartbeatRef.current);
      heartbeatRef.current = null;
    }

    setSession(null);
    localStorage.removeItem('scraping_session');
    localStorage.removeItem(SESSION_LOCK_KEY);
    console.log('Cleaned up scraping session');
  }, []);

  const checkSessionConflict = useCallback((sessionId: string): boolean => {
    const existingLock = localStorage.getItem(SESSION_LOCK_KEY);
    return existingLock !== null && existingLock !== sessionId;
  }, []);

  const isSessionOwner = session?.isOwner ?? false;

  // Set up heartbeat mechanism when session is active
  useEffect(() => {
    if (session && session.isOwner) {
      heartbeatRef.current = setInterval(() => {
        updateActivity();
      }, SESSION_HEARTBEAT_INTERVAL);

      return () => {
        if (heartbeatRef.current) {
          clearInterval(heartbeatRef.current);
          heartbeatRef.current = null;
        }
      };
    }
  }, [session, updateActivity]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (heartbeatRef.current) {
        clearInterval(heartbeatRef.current);
      }
    };
  }, []);

  return {
    session,
    isSessionOwner,
    createSession,
    updateActivity,
    cleanupSession,
    checkSessionConflict
  };
}
