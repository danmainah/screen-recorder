import { NextRequest, NextResponse } from 'next/server';
import { deleteVideo, getDatabase } from '@/lib/db';
import fs from 'fs';
import path from 'path';

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ videoId: string }> }
) {
  try {
    getDatabase();
    const { videoId } = await params;

    // Delete from database
    deleteVideo(videoId);

    // Delete video file
    const videoPath = path.join(process.cwd(), 'data', 'videos', `${videoId}.webm`);
    if (fs.existsSync(videoPath)) {
      fs.unlinkSync(videoPath);
    }

    return NextResponse.json(
      { message: 'Video deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error deleting video:', error);
    return NextResponse.json(
      { error: 'Failed to delete video' },
      { status: 500 }
    );
  }
}
