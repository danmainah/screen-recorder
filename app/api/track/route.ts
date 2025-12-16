import { NextRequest, NextResponse } from 'next/server';
import { addCompletionPercentage, getDatabase } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    // Initialize database
    getDatabase();

    const body = await request.json();
    const { videoId, completionPercentage } = body;

    if (!videoId || completionPercentage === undefined) {
      return NextResponse.json(
        { error: 'Missing videoId or completionPercentage' },
        { status: 400 }
      );
    }

    // Validate completion percentage
    if (
      typeof completionPercentage !== 'number' ||
      completionPercentage < 0 ||
      completionPercentage > 100
    ) {
      return NextResponse.json(
        { error: 'completionPercentage must be between 0 and 100' },
        { status: 400 }
      );
    }

    // Add completion percentage
    addCompletionPercentage(videoId, completionPercentage);

    return NextResponse.json(
      { success: true },
      { status: 200 }
    );
  } catch (error) {
    console.error('Track error:', error);
    return NextResponse.json(
      { error: 'Failed to track completion' },
      { status: 500 }
    );
  }
}
