'use client';

import { exportVideo, generateVideoFilename } from '@/lib/videoExport';

interface ExportButtonProps {
  blob: Blob;
  disabled?: boolean;
}

export function ExportButton({ blob, disabled = false }: ExportButtonProps) {
  const handleExport = () => {
    try {
      const filename = generateVideoFilename();
      exportVideo(blob, filename);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export video. Please try again.');
    }
  };

  return (
    <button
      onClick={handleExport}
      disabled={disabled}
      className="px-6 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
    >
      Export Video
    </button>
  );
}
