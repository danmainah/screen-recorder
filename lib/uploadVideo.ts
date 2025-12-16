/**
 * Upload a video blob to the server
 * @param blob - The video blob to upload
 * @returns Upload response with videoId and shareUrl
 */
export async function uploadVideo(blob: Blob): Promise<{
  videoId: string;
  shareUrl: string;
  metadata: any;
}> {
  try {
    const formData = new FormData();
    formData.append('video', blob, 'recording.webm');

    const response = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Upload failed');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Upload error:', error);
    throw error;
  }
}
