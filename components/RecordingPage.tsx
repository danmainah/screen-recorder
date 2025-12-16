'use client';

import { useState } from 'react';
import { useMediaRecorder } from '@/lib/useMediaRecorder';
import { VideoPreview } from './VideoPreview';
import { TrimControls } from './TrimControls';

import { trimVideo } from '@/lib/ffmpegTrim';
import { ExportButton } from './ExportButton';

export function RecordingPage() {
  const { isRecording, recordedBlob, error, startRecording, stopRecording } = useMediaRecorder();
  const [showPreview, setShowPreview] = useState(false);
  const [videoDuration, setVideoDuration] = useState<number | null>(null);
  const [isTrimming, setIsTrimming] = useState(false);
  const [trimError, setTrimError] = useState<string | null>(null);
  const [trimmedBlob, setTrimmedBlob] = useState<Blob | null>(null);
  const [trimmedDuration, setTrimmedDuration] = useState<number | null>(null);

  const handleStartRecording = async () => {
    await startRecording();
  };

  const handleStopRecording = () => {
    stopRecording();
    setShowPreview(true);
    setTrimmedBlob(null);
    setTrimError(null);
  };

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

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8">Screen Recorder</h1>

      {/* Recording Controls */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="flex gap-4 mb-4">
          <button
            onClick={handleStartRecording}
            disabled={isRecording}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            Start Recording
          </button>
          <button
            onClick={handleStopRecording}
            disabled={!isRecording}
            className="px-6 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            Stop Recording
          </button>
        </div>

        {/* Recording Indicator */}
        {isRecording && (
          <div className="flex items-center gap-2 text-red-600 font-medium">
            <div className="w-3 h-3 bg-red-600 rounded-full animate-pulse"></div>
            Recording in progress...
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}
      </div>

      {/* Preview Section */}
      {showPreview && recordedBlob && (
        <div className="bg-white rounded-lg shadow p-6 space-y-6">
          <div>
            <h2 className="text-xl font-bold mb-4">Preview</h2>
            <VideoPreview
              blob={recordedBlob}
              onDurationChange={setVideoDuration}
            />
          </div>

          {/* Trim Controls */}
          {videoDuration !== null && !trimmedBlob && (
            <div className="border-t pt-6">
              <TrimControls
                videoDuration={videoDuration}
                onTrim={handleTrim}
                isLoading={isTrimming}
              />
              {trimError && (
                <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                  {trimError}
                </div>
              )}
            </div>
          )}

          {/* Trimmed Video Preview */}
          {trimmedBlob && (
            <div className="border-t pt-6 space-y-4">
              <h2 className="text-xl font-bold">Trimmed Video</h2>
              <VideoPreview
                blob={trimmedBlob}
                onDurationChange={setTrimmedDuration}
              />
              <div className="flex gap-4">
                <ExportButton blob={trimmedBlob} />
                <button
                  onClick={() => {
                    setTrimmedBlob(null);
                    setTrimError(null);
                  }}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg font-medium hover:bg-gray-700"
                >
                  Trim Again
                </button>
              </div>
            </div>
          )}

          <p className="text-gray-600">
            Video recorded successfully. Ready for trimming and upload.
          </p>
        </div>
      )}
    </div>
  );
}
