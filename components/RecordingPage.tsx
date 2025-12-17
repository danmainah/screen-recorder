'use client';

import { useState, useEffect } from 'react';
import { useMediaRecorder } from '@/lib/useMediaRecorder';
import { VideoPreview } from './VideoPreview';
import { TrimControls } from './TrimControls';

import { trimVideo } from '@/lib/ffmpegTrim';
import { ExportButton } from './ExportButton';
import { uploadVideo } from '@/lib/uploadVideo';
import { VideosList } from './VideosList';
import { RecordingOverlay } from './RecordingOverlay';

function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  if (hours > 0) {
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export function RecordingPage() {
  const { isRecording, recordedBlob, error, elapsedTime, startRecording, stopRecording } = useMediaRecorder();
  const [showPreview, setShowPreview] = useState(false);
  const [videoDuration, setVideoDuration] = useState<number | null>(null);
  const [isTrimming, setIsTrimming] = useState(false);
  const [trimError, setTrimError] = useState<string | null>(null);
  const [trimmedBlob, setTrimmedBlob] = useState<Blob | null>(null);
  const [trimmedDuration, setTrimmedDuration] = useState<number | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [shareLink, setShareLink] = useState<string | null>(null);
  const [recordingStarted, setRecordingStarted] = useState(false);

  const handleStartRecording = async () => {
    await startRecording();
    setRecordingStarted(true);
  };

  const handleStopRecording = () => {
    stopRecording();
    setShowPreview(true);
    setTrimmedBlob(null);
    setTrimError(null);
    setRecordingStarted(false);
  };

  // Handle keyboard shortcut (Esc to stop recording)
  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && isRecording) {
      e.preventDefault();
      handleStopRecording();
    }
  };

  // Add keyboard event listener
  useEffect(() => {
    if (isRecording) {
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        window.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [isRecording]);

  const handleTrim = async (startTime: number, endTime: number) => {
    if (!recordedBlob) return;

    try {
      setIsTrimming(true);
      setTrimError(null);

      const trimmed = await trimVideo(recordedBlob, startTime, endTime);
      setTrimmedBlob(trimmed);
      setTrimmedDuration(endTime - startTime);
    } catch (err) {
      setTrimError(
        err instanceof Error ? err.message : 'Failed to trim video'
      );
    } finally {
      setIsTrimming(false);
    }
  };

  const handleUpload = async () => {
    if (!trimmedBlob) return;

    try {
      setIsUploading(true);
      setUploadError(null);
      setShareLink(null);

      const result = await uploadVideo(trimmedBlob);
      setShareLink(result.shareUrl);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Failed to upload video'
      );
    } finally {
      setIsUploading(false);
    }
  };

  const copyShareLink = () => {
    if (shareLink) {
      const fullUrl = `${window.location.origin}${shareLink}`;
      navigator.clipboard.writeText(fullUrl);
      alert('Share link copied to clipboard!');
    }
  };

  const handleRecordingComplete = () => {
    setShareLink(null);
    setTrimmedBlob(null);
    setShowPreview(false);
    setRecordingStarted(false);
    // Refresh videos list
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-green-950 to-slate-950 px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
      {/* Recording Overlay with Timer and Stop Button */}
      <RecordingOverlay isRecording={isRecording} elapsedTime={elapsedTime} onStop={handleStopRecording} />

      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8 sm:mb-12 lg:mb-16 text-center px-4">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-emerald-50 mb-2 sm:mb-3">Screen Recorder</h1>
          <p className="text-emerald-200/70 text-base sm:text-lg">Record, trim, and share your screen with ease</p>
        </div>

        {/* Recording Controls Card */}
        <div className="bg-gradient-to-br from-green-900/60 to-emerald-900/50 rounded-xl sm:rounded-2xl shadow-2xl p-4 sm:p-6 lg:p-8 mb-6 sm:mb-8 border-2 border-emerald-500/60 backdrop-blur-sm">
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 mb-6 sm:mb-8">
            <button
              onClick={handleStartRecording}
              disabled={isRecording}
              className="flex-1 px-3 sm:px-4 py-2 sm:py-2.5 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-lg font-semibold hover:from-cyan-600 hover:to-blue-600 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-cyan-500/50 disabled:shadow-none text-xs sm:text-sm"
            >
              ● Start Recording
            </button>
            <button
              onClick={handleStopRecording}
              disabled={!isRecording}
              className="flex-1 px-3 sm:px-4 py-2 sm:py-2.5 bg-gradient-to-r from-red-500 to-rose-500 text-white rounded-lg font-semibold hover:from-red-600 hover:to-rose-600 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-red-500/50 disabled:shadow-none text-xs sm:text-sm"
            >
              ■ Stop Recording
            </button>
          </div>

          {/* Recording Indicator and Timer */}
          {isRecording && (
            <div className="space-y-4 sm:space-y-6 bg-gradient-to-br from-green-900/80 to-emerald-900/70 rounded-lg sm:rounded-xl p-4 sm:p-6 lg:p-8 border-2 border-emerald-400/60 backdrop-blur-sm">
              <div className="flex items-center justify-center gap-2 sm:gap-3">
                <div className="w-3 sm:w-4 h-3 sm:h-4 bg-emerald-300 rounded-full animate-pulse shadow-lg shadow-emerald-300/70"></div>
                <span className="text-emerald-200 font-semibold text-sm sm:text-base lg:text-lg">Recording in progress...</span>
              </div>
              <div className="text-center">
                <div className="text-4xl sm:text-5xl lg:text-7xl font-mono font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-200 via-green-300 to-emerald-400 tracking-wider drop-shadow-lg">
                  {formatTime(elapsedTime)}
                </div>
                <p className="text-emerald-200/70 text-xs sm:text-sm mt-3 sm:mt-4">Keep recording or click Stop when done</p>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mt-4 sm:mt-6 p-4 sm:p-6 bg-red-900/30 border border-red-500/50 rounded-lg sm:rounded-xl text-red-200 backdrop-blur-sm text-sm sm:text-base">
              <p className="font-semibold mb-1">⚠ Error</p>
              <p>{error}</p>
            </div>
          )}

          {/* Recording Status */}
          {!isRecording && recordingStarted && !showPreview && (
            <div className="mt-4 sm:mt-6 p-3 sm:p-4 bg-emerald-900/30 border border-emerald-500/50 rounded-lg sm:rounded-xl text-emerald-200 text-center backdrop-blur-sm text-sm sm:text-base">
              Processing your recording...
            </div>
          )}
        </div>

        {/* Preview Section */}
        {showPreview && recordedBlob && (
          <div className="bg-gradient-to-br from-green-900/50 to-emerald-900/40 rounded-xl sm:rounded-2xl shadow-2xl p-4 sm:p-6 lg:p-8 space-y-6 sm:space-y-8 border-2 border-emerald-500/50 backdrop-blur-sm">
            {/* Original Video Preview */}
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-emerald-100 mb-4 sm:mb-6">📹 Original Recording</h2>
              <div className="bg-green-950/70 rounded-lg sm:rounded-xl overflow-hidden border-2 border-emerald-500/40 backdrop-blur-sm">
                <VideoPreview
                  blob={recordedBlob}
                  onDurationChange={setVideoDuration}
                />
              </div>
            </div>

            {/* Trim Controls */}
            {videoDuration !== null && !trimmedBlob && (
              <div className="border-t-2 border-emerald-500/40 pt-6 sm:pt-8">
                <h2 className="text-xl sm:text-2xl font-bold text-emerald-100 mb-4 sm:mb-6">✂️ Trim Your Video</h2>
                <div className="bg-green-950/70 rounded-lg sm:rounded-xl p-4 sm:p-6 border-2 border-emerald-500/40 backdrop-blur-sm">
                  <TrimControls
                    videoDuration={videoDuration}
                    onTrim={handleTrim}
                    isLoading={isTrimming}
                  />
                </div>
                {trimError && (
                  <div className="mt-4 sm:mt-6 p-4 sm:p-6 bg-red-900/30 border border-red-500/50 rounded-lg sm:rounded-xl text-red-200 backdrop-blur-sm text-sm sm:text-base">
                    <p className="font-semibold mb-1">⚠ Trimming Error</p>
                    <p>{trimError}</p>
                  </div>
                )}
              </div>
            )}

            {/* Trimmed Video Preview */}
            {trimmedBlob && !shareLink && (
              <div className="border-t-2 border-emerald-500/40 pt-6 sm:pt-8 space-y-4 sm:space-y-6">
                <h2 className="text-xl sm:text-2xl font-bold text-emerald-100">✨ Trimmed Video</h2>
                <div className="bg-green-950/70 rounded-lg sm:rounded-xl overflow-hidden border-2 border-emerald-500/40 backdrop-blur-sm">
                  <VideoPreview
                    blob={trimmedBlob}
                    onDurationChange={setTrimmedDuration}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3">
                  <ExportButton blob={trimmedBlob} />
                  <button
                    onClick={handleUpload}
                    disabled={isUploading}
                    className="px-3 sm:px-4 py-2 bg-gradient-to-r from-emerald-500 to-green-500 text-white rounded-lg font-semibold hover:from-emerald-600 hover:to-green-600 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-emerald-500/50 text-xs sm:text-sm"
                  >
                    {isUploading ? '⏳ Uploading...' : '☁️ Upload Video'}
                  </button>
                  <button
                    onClick={() => {
                      setTrimmedBlob(null);
                      setTrimError(null);
                    }}
                    className="px-3 sm:px-4 py-2 bg-gradient-to-r from-teal-500 to-emerald-500 text-white rounded-lg font-semibold hover:from-teal-600 hover:to-emerald-600 transition-all duration-200 shadow-lg hover:shadow-teal-500/50 text-xs sm:text-sm"
                  >
                    ✂️ Trim Again
                  </button>
                </div>

                {uploadError && (
                  <div className="p-4 sm:p-6 bg-red-900/30 border border-red-500/50 rounded-lg sm:rounded-xl text-red-200 backdrop-blur-sm text-sm sm:text-base">
                    <p className="font-semibold mb-2 sm:mb-3">⚠ Upload Error</p>
                    <p className="mb-3 sm:mb-4">{uploadError}</p>
                    <button
                      onClick={handleUpload}
                      disabled={isUploading}
                      className="text-xs sm:text-sm font-semibold underline hover:no-underline text-red-100"
                    >
                      🔄 Retry Upload
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Share Link Section */}
            {shareLink && (
              <div className="border-t-2 border-emerald-500/40 pt-6 sm:pt-8 space-y-4 sm:space-y-6 bg-gradient-to-br from-emerald-900/60 to-green-900/50 p-4 sm:p-6 lg:p-8 rounded-lg sm:rounded-xl border-2 border-emerald-500/50 backdrop-blur-sm">
                <div className="text-center">
                  <h2 className="text-2xl sm:text-3xl font-bold text-emerald-200 mb-1 sm:mb-2">🎉 Success!</h2>
                  <p className="text-emerald-100 text-sm sm:text-base">Your video has been uploaded and is ready to share</p>
                </div>
                <div className="space-y-2 sm:space-y-3">
                  <p className="text-emerald-200 text-xs sm:text-sm font-semibold">Share Link:</p>
                  <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                    <input
                      type="text"
                      value={`${window.location.origin}${shareLink}`}
                      readOnly
                      className="flex-1 px-3 sm:px-4 py-2 sm:py-2.5 border-2 border-emerald-500/50 rounded-lg bg-green-950/70 text-emerald-200 font-mono text-xs sm:text-sm backdrop-blur-sm overflow-x-auto"
                    />
                    <button
                      onClick={copyShareLink}
                      className="px-3 sm:px-4 py-2 sm:py-2.5 bg-gradient-to-r from-emerald-500 to-green-500 text-white rounded-lg font-semibold hover:from-emerald-600 hover:to-green-600 transition-all duration-200 shadow-lg hover:shadow-emerald-500/50 text-xs sm:text-sm whitespace-nowrap"
                    >
                      📋 Copy
                    </button>
                  </div>
                </div>
                <button
                  onClick={handleRecordingComplete}
                  className="w-full px-4 sm:px-6 py-2 sm:py-2.5 bg-gradient-to-r from-emerald-500 to-green-500 text-white rounded-lg font-semibold hover:from-emerald-600 hover:to-green-600 transition-all duration-200 shadow-lg hover:shadow-emerald-500/50 text-xs sm:text-sm"
                >
                  🎬 Record Another Video
                </button>
              </div>
            )}
          </div>
        )}

        {/* Videos List Section */}
        {!showPreview && (
          <div className="mt-12 bg-gradient-to-br from-green-900/50 to-emerald-900/40 rounded-xl sm:rounded-2xl shadow-2xl p-4 sm:p-6 lg:p-8 border-2 border-emerald-500/50 backdrop-blur-sm">
            <VideosList />
          </div>
        )}
      </div>
    </div>
  );
}
