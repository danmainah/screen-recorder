import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { createVideo, getDatabase } from '@/lib/db';
import { saveVideoToLocalStorage } from '@/lib/storage';

export async function POST(request: NextRequest) {
  try {
    // Initialize database
    getDatabase();

    const formData = await request.formData();
    const videoBlob = formData.get('video') as Blob;

    if (!videoBlob) {
      return NextResponse.json(
        { error: 'No video provided' },
        { status: 400 }
      );
    }

    // Generate unique video ID
    const videoId = uuidv4();

    // Save video to storage
    const fileUrl = await saveVideoToLocalStorage(videoBlob, videoId);

    // Get video duration from blob metadata
    // For now, we'll estimate based on file size (rough approximation)
    const fileSizeInBytes = videoBlob.size;
    const estimatedDuration = Math.ceil(fileSizeInBytes / 100000); // Rough estimate

    // Create metadata record
    const metadata = createVideo({
      videoId,
      fileUrl,
      duration: estimatedDuration,
      createdAt: new Date().toISOString(),
      viewCount: 0,
      completionCount: 0,
    });

    return NextResponse.json(
      {
        success: true,
        videoId,
        shareUrl: `/share/${videoId}`,
        metadata,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'Failed to upload video' },
      { status: 500 }
    );
  }
}
