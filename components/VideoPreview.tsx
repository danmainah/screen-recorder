'use client';

import { useEffect, useState } from 'react';
import { getVideoDuration, formatDuration } from '@/lib/videoDuration';

interface VideoPreviewProps {
  blob: Blob;
  onDurationChange?: (duration: number) => void;
}

export function VideoPreview({ blob, onDurationChange }: VideoPreviewProps) {
  const [duration, setDuration] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadDuration = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const videoDuration = await getVideoDuration(blob);
        setDuration(videoDuration);
        onDurationChange?.(videoDuration);
      } catch (err) {
        setError('Failed to load video duration');
        console.error('Error loading video duration:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadDuration();
  }, [blob, onDurationChange]);

  const videoUrl = URL.createObjectURL(blob);

  return (
    <div className="space-y-4">
      <div className="bg-black rounded-lg overflow-hidden">
        <video
          src={videoUrl}
          controls
          className="w-full"
          onContextMenu={(e) => e.preventDefault()}
        />
      </div>

      {isLoading && (
        <div className="text-center text-gray-600">
          Loading video information...
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          {error}
        </div>
      )}

      {duration !== null && !isLoading && (
        <div className="flex items-center justify-between p-4 bg-gray-100 rounded-lg">
          <span className="text-gray-700 font-medium">Duration:</span>
          <span className="text-lg font-bold text-gray-900">
            {formatDuration(duration)}
          </span>
        </div>
      )}
    </div>
  );
}
