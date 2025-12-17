'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface VideoMetadata {
  videoId: string;
  fileUrl: string;
  duration: number;
  createdAt: string;
  viewCount: number;
  completionCount: number;
  completionPercentages: number[];
}

export function VideosList() {
  const [videos, setVideos] = useState<VideoMetadata[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    fetchVideos();
  }, []);

  const fetchVideos = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await fetch('/api/videos');
      if (!response.ok) throw new Error('Failed to fetch videos');
      const data = await response.json();
      setVideos(data.videos);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load videos');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (videoId: string) => {
    if (!confirm('Are you sure you want to delete this video?')) return;

    try {
      setDeletingId(videoId);
      const response = await fetch(`/api/video/${videoId}/delete`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete video');

      setVideos(videos.filter((v) => v.videoId !== videoId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete video');
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <p className="text-emerald-200">Loading videos...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-900/30 border border-red-500/50 rounded-lg text-red-200">
        <p className="font-semibold mb-1">⚠ Error</p>
        <p>{error}</p>
      </div>
    );
  }

  if (videos.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-emerald-200/70 text-lg">No videos yet. Start recording to create your first video!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-emerald-100 mb-6">📹 Your Videos</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {videos.map((video) => (
          <div
            key={video.videoId}
            className="bg-gradient-to-br from-green-900/50 to-emerald-900/40 rounded-lg border-2 border-emerald-500/40 p-4 hover:border-emerald-500/60 transition-all duration-200 backdrop-blur-sm"
          >
            <div className="space-y-3">
              {/* Video Title */}
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-emerald-100 font-semibold text-sm truncate flex-1">
                  Video {video.videoId.slice(0, 8)}...
                </h3>
                <button
                  onClick={() => handleDelete(video.videoId)}
                  disabled={deletingId === video.videoId}
                  className="px-2 py-1 bg-red-600/80 hover:bg-red-700 disabled:bg-gray-600 text-white rounded text-xs font-semibold transition-all duration-200"
                >
                  {deletingId === video.videoId ? '🗑️ Deleting...' : '🗑️ Delete'}
                </button>
              </div>

              {/* Video Info */}
              <div className="space-y-2 text-xs text-emerald-200/70">
                <p>
                  <span className="font-semibold text-emerald-200">Duration:</span> {formatDuration(video.duration)}
                </p>
                <p>
                  <span className="font-semibold text-emerald-200">Views:</span> {video.viewCount}
                </p>
                <p>
                  <span className="font-semibold text-emerald-200">Uploaded:</span> {formatDate(video.createdAt)}
                </p>
                {video.completionPercentages.length > 0 && (
                  <p>
                    <span className="font-semibold text-emerald-200">Avg Completion:</span>{' '}
                    {Math.round(
                      video.completionPercentages.reduce((a, b) => a + b, 0) /
                        video.completionPercentages.length
                    )}
                    %
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 pt-2">
                <Link
                  href={`/share/${video.videoId}`}
                  className="flex-1 px-3 py-2 bg-gradient-to-r from-emerald-500 to-green-500 text-white rounded text-xs font-semibold hover:from-emerald-600 hover:to-green-600 transition-all duration-200 text-center"
                >
                  👁️ View
                </Link>
                <button
                  onClick={() => {
                    const shareUrl = `${window.location.origin}/share/${video.videoId}`;
                    navigator.clipboard.writeText(shareUrl);
                    alert('Share link copied!');
                  }}
                  className="flex-1 px-3 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded text-xs font-semibold hover:from-cyan-600 hover:to-blue-600 transition-all duration-200"
                >
                  🔗 Share
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
