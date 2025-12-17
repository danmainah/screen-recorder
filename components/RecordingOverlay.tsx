'use client';

import { useEffect, useRef } from 'react';

interface RecordingOverlayProps {
  isRecording: boolean;
  elapsedTime: number;
  onStop: () => void;
  screenStream: MediaStream | null;
}

export function RecordingOverlay({ isRecording, elapsedTime, onStop, screenStream }: RecordingOverlayProps) {
  const checkIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!isRecording || !screenStream) {
      if (checkIntervalRef.current) {
        clearInterval(checkIntervalRef.current);
        checkIntervalRef.current = null;
      }
      return;
    }

    // Monitor for when user clicks "Stop sharing" in the browser's native UI
    // Check if the video track is still active
    checkIntervalRef.current = setInterval(() => {
      if (screenStream) {
        const videoTracks = screenStream.getVideoTracks();
        
        // If no video tracks or the track is ended, stop recording
        if (videoTracks.length === 0 || (videoTracks[0] && videoTracks[0].readyState === 'ended')) {
          onStop();
          if (checkIntervalRef.current) {
            clearInterval(checkIntervalRef.current);
            checkIntervalRef.current = null;
          }
        }
      }
    }, 300);

    return () => {
      if (checkIntervalRef.current) {
        clearInterval(checkIntervalRef.current);
        checkIntervalRef.current = null;
      }
    };
  }, [isRecording, screenStream, onStop]);

  return null;
}
