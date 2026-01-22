// Custom hook for scraping session management

import { useState, useEffect, useCallback } from 'react';
import { ScrapingSession, UseScrapingSessionReturn } from '../types';

export function useScrapingSession(): UseScrapingSessionReturn {
  const [session, setSession] = useState<ScrapingSession | null>(null);

  // Load session from localStorage on mount
  useEffect(() => {
    const storedSession = localStorage.getItem('scraping_session');
    if (storedSession) {
      try {
        const parsedSession = JSON.parse(storedSession);
        setSession(parsedSession);
      } catch (error) {
        console.warn('Failed to parse stored session:', error);
        localStorage.removeItem('scraping_session');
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
    setSession(null);
    localStorage.removeItem('scraping_session');
    console.log('Cleaned up scraping session');
  }, []);

  const checkSessionConflict = useCallback((sessionId: string): boolean => {
    return false; // Always return false - no conflict checking
  }, []);

  const isSessionOwner = session?.isOwner ?? false;

  return {
    session,
    isSessionOwner,
    createSession,
    updateActivity,
    cleanupSession,
    checkSessionConflict
  };
}
