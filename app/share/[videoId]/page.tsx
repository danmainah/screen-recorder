'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

interface VideoMetadata {
  videoId: string;
  fileUrl: string;
  duration: number;
  createdAt: string;
  viewCount: number;
  completionCount: number;
  completionPercentages: number[];
}

export default function SharePage() {
  const params = useParams();
  const videoId = params.videoId as string;

  const [video, setVideo] = useState<VideoMetadata | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [watchedPercentage, setWatchedPercentage] = useState(0);

  useEffect(() => {
    const fetchVideo = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const response = await fetch(`/api/video/${videoId}`);

        if (!response.ok) {
          if (response.status === 404) {
            setError('Video not found. The link may be invalid or the video may have been deleted.');
          } else {
            setError('Failed to load video');
          }
          return;
        }

        const data = await response.json();
        setVideo(data.video);
      } catch (err) {
        setError('Failed to load video');
        console.error('Error fetching video:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchVideo();
  }, [videoId]);

  const handleVideoTimeUpdate = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    const video = e.currentTarget;
    const percentage = (video.currentTime / video.duration) * 100;
    setWatchedPercentage(percentage);
  };

  const handleVideoEnd = async () => {
    try {
      await fetch('/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          videoId,
          completionPercentage: 100,
        }),
      });
    } catch (err) {
      console.error('Error tracking completion:', err);
    }
  };

  const handleVideoUnload = async () => {
    if (watchedPercentage > 0 && watchedPercentage < 100) {
      try {
        await fetch('/api/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            videoId,
            completionPercentage: Math.round(watchedPercentage),
          }),
        });
      } catch (err) {
        console.error('Error tracking completion:', err);
      }
    }
  };

  useEffect(() => {
    window.addEventListener('beforeunload', handleVideoUnload);
    return () => {
      window.removeEventListener('beforeunload', handleVideoUnload);
    };
  }, [watchedPercentage, videoId]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-gray-600">Loading video...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-red-600 font-medium">{error}</p>
        </div>
      </div>
    );
  }

  if (!video) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-gray-600">Video not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8">Shared Video</h1>

      <div className="bg-white rounded-lg shadow p-6 space-y-6">
        {/* Video Player */}
        <div className="bg-black rounded-lg overflow-hidden">
          <video
            src={video.fileUrl}
            controls
            className="w-full"
            onTimeUpdate={handleVideoTimeUpdate}
            onEnded={handleVideoEnd}
          />
        </div>

        {/* Analytics */}
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-100 rounded-lg">
            <span className="text-gray-700 font-medium">Views:</span>
            <span className="text-lg font-bold text-gray-900">{video.viewCount}</span>
          </div>

          {video.completionPercentages.length > 0 && (
            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-200">
              <span className="text-gray-700 font-medium">Average Watch Completion:</span>
              <span className="text-lg font-bold text-blue-900">
                {Math.round(
                  video.completionPercentages.reduce((a, b) => a + b, 0) /
                    video.completionPercentages.length
                )}
                %
              </span>
            </div>
          )}
        </div>

        {/* Video Info */}
        <div className="space-y-2 text-sm text-gray-600">
          <p>
            <span className="font-medium">Duration:</span> {Math.floor(video.duration / 60)}:
            {String(Math.floor(video.duration % 60)).padStart(2, '0')}
          </p>
          <p>
            <span className="font-medium">Uploaded:</span>{' '}
            {new Date(video.createdAt).toLocaleDateString()}
          </p>
        </div>
      </div>
    </div>
  );
}
