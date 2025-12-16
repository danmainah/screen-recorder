import fs from 'fs';
import path from 'path';

/**
 * Save video blob to local file system
 * @param blob - The video blob to save
 * @param videoId - Unique video identifier
 * @returns The file path where the video was saved
 */
export async function saveVideoToLocalStorage(
  blob: Blob,
  videoId: string
): Promise<string> {
  try {
    // Create videos directory if it doesn't exist
    const videosDir = path.join(process.cwd(), 'public', 'videos');
    if (!fs.existsSync(videosDir)) {
      fs.mkdirSync(videosDir, { recursive: true });
    }

    // Save file
    const filename = `${videoId}.webm`;
    const filepath = path.join(videosDir, filename);
    const buffer = await blob.arrayBuffer();
    fs.writeFileSync(filepath, Buffer.from(buffer));

    // Return public URL
    return `/videos/${filename}`;
  } catch (error) {
    console.error('Error saving video to local storage:', error);
    throw new Error('Failed to save video');
  }
}

/**
 * Get video file from local storage
 */
export function getVideoFromLocalStorage(videoId: string): Buffer | null {
  try {
    const videosDir = path.join(process.cwd(), 'public', 'videos');
    const filepath = path.join(videosDir, `${videoId}.webm`);

    if (!fs.existsSync(filepath)) {
      return null;
    }

    return fs.readFileSync(filepath);
  } catch (error) {
    console.error('Error reading video from local storage:', error);
    return null;
  }
}

/**
 * Delete video file from local storage
 */
export function deleteVideoFromLocalStorage(videoId: string): boolean {
  try {
    const videosDir = path.join(process.cwd(), 'public', 'videos');
    const filepath = path.join(videosDir, `${videoId}.webm`);

    if (fs.existsSync(filepath)) {
      fs.unlinkSync(filepath);
      return true;
    }

    return false;
  } catch (error) {
    console.error('Error deleting video from local storage:', error);
    return false;
  }
}
