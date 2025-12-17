import { NextRequest, NextResponse } from 'next/server';
import { getVideo, incrementViewCount, getDatabase } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ videoId: string }> }
) {
  try {
    // Initialize database
    getDatabase();

    const { videoId } = await params;

    // Get video metadata
    const video = getVideo(videoId);

    if (!video) {
      return NextResponse.json(
        { error: 'Video not found' },
        { status: 404 }
      );
    }

    // Increment view count
    incrementViewCount(videoId);

    // Get updated video with new view count
    const updatedVideo = getVideo(videoId);

    return NextResponse.json(
      {
        video: updatedVideo,
        url: video.fileUrl,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error fetching video:', error);
    return NextResponse.json(
      { error: 'Failed to fetch video' },
      { status: 500 }
    );
  }
}
