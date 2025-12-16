/**
 * Validate trim range
 * Returns error message if invalid, null if valid
 */
export function validateTrimRange(
  startTime: number,
  endTime: number,
  videoDuration: number
): string | null {
  // Check if values are numbers
  if (isNaN(startTime) || isNaN(endTime)) {
    return 'Start and end times must be valid numbers';
  }

  // Check if start time is less than end time
  if (startTime >= endTime) {
    return 'Start time must be less than end time';
  }

  // Check if both times are within video duration
  if (startTime < 0) {
    return 'Start time cannot be negative';
  }

  if (endTime > videoDuration) {
    return 'End time cannot exceed video duration';
  }

  return null;
}

/**
 * Get default trim values for a video
 */
export function getDefaultTrimValues(videoDuration: number) {
  return {
    startTime: 0,
    endTime: Math.ceil(videoDuration),
  };
}
