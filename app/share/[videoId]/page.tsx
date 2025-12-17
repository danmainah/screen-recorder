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
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-950 via-green-950 to-slate-950 px-4">
        <div className="text-center">
          <p className="text-emerald-200">Loading video...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-950 via-green-950 to-slate-950 px-4">
        <div className="text-center">
          <p className="text-red-400 font-medium text-sm sm:text-base">{error}</p>
        </div>
      </div>
    );
  }

  if (!video) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-950 via-green-950 to-slate-950 px-4">
        <div className="text-center">
          <p className="text-emerald-200">Video not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-green-950 to-slate-950 px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-emerald-50 mb-6 sm:mb-8">Shared Video</h1>

        <div className="bg-gradient-to-br from-green-900/30 to-emerald-900/20 rounded-lg sm:rounded-2xl shadow-2xl p-4 sm:p-6 lg:p-8 space-y-4 sm:space-y-6 border border-green-700/50 backdrop-blur-sm">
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
          <div className="space-y-3 sm:space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 sm:p-4 bg-green-900/40 rounded-lg border border-green-700/50 backdrop-blur-sm">
              <span className="text-emerald-200 font-medium text-sm sm:text-base mb-2 sm:mb-0">Views:</span>
              <span className="text-lg sm:text-xl font-bold text-emerald-300">{video.viewCount}</span>
            </div>

            {video.completionPercentages.length > 0 && (
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 sm:p-4 bg-emerald-900/40 rounded-lg border border-emerald-600/40 backdrop-blur-sm">
                <span className="text-emerald-200 font-medium text-sm sm:text-base mb-2 sm:mb-0">Average Watch Completion:</span>
                <span className="text-lg sm:text-xl font-bold text-emerald-300">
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
          <div className="space-y-2 text-xs sm:text-sm text-emerald-200/70 border-t border-green-700/50 pt-4 sm:pt-6">
            <p>
              <span className="font-medium text-emerald-200">Duration:</span> {Math.floor(video.duration / 60)}:
              {String(Math.floor(video.duration % 60)).padStart(2, '0')}
            </p>
            <p>
              <span className="font-medium text-emerald-200">Uploaded:</span>{' '}
              {new Date(video.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
