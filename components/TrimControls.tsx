'use client';

import { useState, useEffect } from 'react';
import { validateTrimRange, getDefaultTrimValues } from '@/lib/trimValidation';
import { formatDuration } from '@/lib/videoDuration';

interface TrimControlsProps {
  videoDuration: number;
  onTrim?: (startTime: number, endTime: number) => void;
  isLoading?: boolean;
}

export function TrimControls({
  videoDuration,
  onTrim,
  isLoading = false,
}: TrimControlsProps) {
  const defaultValues = getDefaultTrimValues(videoDuration);
  const [startTime, setStartTime] = useState(defaultValues.startTime);
  const [endTime, setEndTime] = useState(defaultValues.endTime);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const newDefaults = getDefaultTrimValues(videoDuration);
    setStartTime(newDefaults.startTime);
    setEndTime(newDefaults.endTime);
    setError(null);
  }, [videoDuration]);

  const handleTrim = () => {
    const validationError = validateTrimRange(startTime, endTime, videoDuration);

    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    onTrim?.(startTime, endTime);
  };

  const handleStartTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value) || 0;
    setStartTime(value);
    setError(null);
  };

  const handleEndTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value) || videoDuration;
    setEndTime(value);
    setError(null);
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-bold">Trim Video</h3>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Start Time (seconds)
          </label>
          <input
            type="number"
            min="0"
            max={videoDuration}
            step="0.1"
            value={startTime}
            onChange={handleStartTimeChange}
            disabled={isLoading}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          />
          <p className="text-xs text-gray-500 mt-1">
            {formatDuration(startTime)}
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            End Time (seconds)
          </label>
          <input
            type="number"
            min="0"
            max={videoDuration}
            step="0.1"
            value={endTime}
            onChange={handleEndTimeChange}
            disabled={isLoading}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          />
          <p className="text-xs text-gray-500 mt-1">
            {formatDuration(endTime)}
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          {error}
        </div>
      )}

      <button
        onClick={handleTrim}
        disabled={isLoading}
        className="w-full px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
      >
        {isLoading ? 'Trimming...' : 'Trim Video'}
      </button>

      <p className="text-sm text-gray-600">
        Duration: {formatDuration(endTime - startTime)}
      </p>
    </div>
  );
}
