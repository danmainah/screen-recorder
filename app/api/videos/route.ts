import { NextRequest, NextResponse } from 'next/server';
import { getAllVideos, getDatabase } from '@/lib/db';

export async function GET() {
  try {
    getDatabase();
    const videos = getAllVideos();
    return NextResponse.json({ videos }, { status: 200 });
  } catch (error) {
    console.error('Error fetching videos:', error);
    return NextResponse.json(
      { error: 'Failed to fetch videos' },
      { status: 500 }
    );
  }
}
