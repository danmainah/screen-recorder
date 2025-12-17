'use client';

import { useEffect, useRef, useState } from 'react';

interface RecordingOverlayProps {
  isRecording: boolean;
  elapsedTime: number;
  onStop: () => void;
}

export function RecordingOverlay({ isRecording, elapsedTime, onStop }: RecordingOverlayProps) {
  const floatingWindowRef = useRef<Window | null>(null);
  const [popupBlocked, setPopupBlocked] = useState(false);

  useEffect(() => {
    if (!isRecording) {
      // Close floating window when recording stops
      if (floatingWindowRef.current && !floatingWindowRef.current.closed) {
        try {
          floatingWindowRef.current.close();
        } catch (err) {
          console.error('Error closing floating window:', err);
        }
        floatingWindowRef.current = null;
      }
      setPopupBlocked(false);
      document.title = 'Screen Recorder';
      return;
    }

    // Open floating window for timer and stop button
    const width = 400;
    const height = 150;
    const left = window.screenX + window.outerWidth - width - 20;
    const top = window.screenY + 20;

    try {
      floatingWindowRef.current = window.open(
        '',
        'RecordingTimer',
        `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=no,menubar=no,toolbar=no,location=no,status=no`
      );

      if (!floatingWindowRef.current) {
        setPopupBlocked(true);
        console.warn('Floating window blocked by browser popup blocker');
        return;
      }

      setPopupBlocked(false);

      const doc = floatingWindowRef.current.document;
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>Recording Timer</title>
          <style>
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
            }
            body {
              background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%);
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              height: 100vh;
              padding: 20px;
              border: 3px solid #991b1b;
            }
            .container {
              text-align: center;
              width: 100%;
            }
            .status {
              display: flex;
              align-items: center;
              justify-content: center;
              gap: 8px;
              margin-bottom: 15px;
            }
            .pulse {
              width: 12px;
              height: 12px;
              background: #fca5a5;
              border-radius: 50%;
              animation: pulse 1s infinite;
            }
            @keyframes pulse {
              0%, 100% { opacity: 1; }
              50% { opacity: 0.5; }
            }
            .status-text {
              color: white;
              font-weight: bold;
              font-size: 16px;
            }
            .timer {
              font-size: 48px;
              font-weight: bold;
              color: #fef08a;
              font-family: 'Courier New', monospace;
              letter-spacing: 2px;
              margin-bottom: 15px;
            }
            .button {
              background: #dc2626;
              color: white;
              border: 2px solid #fca5a5;
              padding: 10px 20px;
              font-size: 14px;
              font-weight: bold;
              border-radius: 8px;
              cursor: pointer;
              transition: all 0.2s;
              width: 100%;
            }
            .button:hover {
              background: #991b1b;
              transform: scale(1.05);
            }
            .button:active {
              transform: scale(0.95);
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="status">
              <div class="pulse"></div>
              <div class="status-text">Recording</div>
            </div>
            <div class="timer" id="timer">00:00</div>
            <button class="button" id="stopBtn">■ Stop Recording</button>
          </div>
          <script>
            const timerEl = document.getElementById('timer');
            const stopBtn = document.getElementById('stopBtn');
            
            stopBtn.addEventListener('click', () => {
              window.opener.postMessage({ action: 'stopRecording' }, '*');
            });
            
            window.addEventListener('message', (event) => {
              if (event.data.action === 'updateTimer') {
                timerEl.textContent = event.data.time;
              }
            });
          </script>
        </body>
        </html>
      `;

      doc.open();
      doc.write(htmlContent);
      doc.close();

      // Try to focus the floating window
      try {
        floatingWindowRef.current.focus();
      } catch (err) {
        console.warn('Could not focus floating window:', err);
      }
    } catch (err) {
      console.error('Failed to open floating window:', err);
      setPopupBlocked(true);
    }

    return () => {
      if (floatingWindowRef.current && !floatingWindowRef.current.closed) {
        try {
          floatingWindowRef.current.close();
        } catch (err) {
          console.error('Error closing floating window on cleanup:', err);
        }
      }
    };
  }, [isRecording]);

  // Update timer in floating window
  useEffect(() => {
    if (!isRecording || !floatingWindowRef.current || floatingWindowRef.current.closed) return;

    const formatTime = (seconds: number): string => {
      const hours = Math.floor(seconds / 3600);
      const minutes = Math.floor((seconds % 3600) / 60);
      const secs = seconds % 60;

      if (hours > 0) {
        return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
      }
      return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    try {
      floatingWindowRef.current.postMessage(
        { action: 'updateTimer', time: formatTime(elapsedTime) },
        '*'
      );
    } catch (err) {
      console.error('Error updating timer in floating window:', err);
    }
  }, [elapsedTime, isRecording]);

  // Listen for stop message from floating window
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data.action === 'stopRecording') {
        onStop();
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [onStop]);

  // Show popup blocked notification
  if (popupBlocked && isRecording) {
    return (
      <div className="fixed top-4 right-4 z-50 bg-red-900/90 border-2 border-red-500 rounded-lg p-4 text-red-100 max-w-sm backdrop-blur-sm">
        <p className="font-semibold mb-2">⚠️ Popup Blocked</p>
        <p className="text-sm">Your browser blocked the floating timer window. Please allow popups for this site and try again.</p>
      </div>
    );
  }

  return null;
}
