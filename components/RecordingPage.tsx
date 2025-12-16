'use client';

import { useState } from 'react';
import { useMediaRecorder } from '@/lib/useMediaRecorder';
import { VideoPreview } from './VideoPreview';
import { TrimControls } from './TrimControls';

export function RecordingPage() {
  const { isRecording, recordedBlob, error, startRecording, stopRecording } = useMediaRecorder();
  const [showPreview, setShowPreview] = useState(false);
  const [videoDuration, setVideoDuration] = useState<number | null>(null);
  const [isTrimming, setIsTrimming] = useState(false);

  const handleStartRecording = async () => {
    await startRecording();
  };

  const handleStopRecording = () => {
    stopRecording();
    setShowPreview(true);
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
          {videoDuration !== null && (
            <div className="border-t pt-6">
              <TrimControls
                videoDuration={videoDuration}
                onTrim={(start, end) => {
                  setIsTrimming(true);
                  // Trimming will be implemented in task 5
                  console.log(`Trimming from ${start} to ${end}`);
                  setIsTrimming(false);
                }}
                isLoading={isTrimming}
              />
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
