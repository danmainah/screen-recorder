import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile } from '@ffmpeg/util';

let ffmpeg: FFmpeg | null = null;

/**
 * Initialize FFmpeg instance
 */
async function initFFmpeg(): Promise<FFmpeg> {
  if (ffmpeg && ffmpeg.loaded) {
    return ffmpeg;
  }

  ffmpeg = new FFmpeg();

  if (!ffmpeg.loaded) {
    await ffmpeg.load();
  }

  return ffmpeg;
}

/**
 * Trim a video blob using ffmpeg.wasm
 * @param blob - The video blob to trim
 * @param startTime - Start time in seconds
 * @param endTime - End time in seconds
 * @returns Trimmed video blob
 */
export async function trimVideo(
  blob: Blob,
  startTime: number,
  endTime: number
): Promise<Blob> {
  try {
    const ff = await initFFmpeg();

    // Write input file
    const inputFileName = 'input.webm';
    const outputFileName = 'output.webm';

    await ff.writeFile(inputFileName, await fetchFile(blob));

    // Run ffmpeg command to trim
    await ff.exec([
      '-i',
      inputFileName,
      '-ss',
      startTime.toString(),
      '-to',
      endTime.toString(),
      '-c',
      'copy',
      outputFileName,
    ]);

    // Read output file
    const data = await ff.readFile(outputFileName);

    // Clean up
    await ff.deleteFile(inputFileName);
    await ff.deleteFile(outputFileName);

    // Create blob from output
    const trimmedBlob = new Blob([new Uint8Array(data as any)], { type: 'video/webm' });

    return trimmedBlob;
  } catch (error) {
    console.error('FFmpeg trimming error:', error);
    throw new Error('Failed to trim video. Please try again with different trim values.');
  }
}

/**
 * Get FFmpeg status
 */
export function isFFmpegReady(): boolean {
  return ffmpeg !== null && ffmpeg.loaded;
}
