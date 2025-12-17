import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

let db: Database.Database | null = null;

/**
 * Initialize database connection
 */
export function initializeDatabase(): Database.Database {
  if (db) {
    return db;
  }

  // Create data directory if it doesn't exist
  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const dbPath = path.join(dataDir, 'videos.db');
  db = new Database(dbPath);

  // Enable foreign keys
  db.pragma('foreign_keys = ON');

  // Create tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS videos (
      videoId TEXT PRIMARY KEY,
      fileUrl TEXT NOT NULL,
      duration REAL NOT NULL,
      createdAt TEXT NOT NULL,
      viewCount INTEGER DEFAULT 0,
      completionCount INTEGER DEFAULT 0,
      completionPercentages TEXT DEFAULT '[]'
    );

    CREATE INDEX IF NOT EXISTS idx_videos_createdAt ON videos(createdAt);
  `);

  return db;
}

/**
 * Get database instance
 */
export function getDatabase(): Database.Database {
  if (!db) {
    return initializeDatabase();
  }
  return db;
}

/**
 * Close database connection
 */
export function closeDatabase(): void {
  if (db) {
    db.close();
    db = null;
  }
}

/**
 * Video metadata type
 */
export interface VideoMetadata {
  videoId: string;
  fileUrl: string;
  duration: number;
  createdAt: string;
  viewCount: number;
  completionCount: number;
  completionPercentages: number[];
}

/**
 * Create a new video record
 */
export function createVideo(metadata: Omit<VideoMetadata, 'completionPercentages'>): VideoMetadata {
  const db = getDatabase();
  const stmt = db.prepare(`
    INSERT INTO videos (videoId, fileUrl, duration, createdAt, viewCount, completionCount, completionPercentages)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    metadata.videoId,
    metadata.fileUrl,
    metadata.duration,
    metadata.createdAt,
    metadata.viewCount,
    metadata.completionCount,
    JSON.stringify([])
  );

  return {
    ...metadata,
    completionPercentages: [],
  };
}

/**
 * Get video by ID
 */
export function getVideo(videoId: string): VideoMetadata | null {
  const db = getDatabase();
  const stmt = db.prepare('SELECT * FROM videos WHERE videoId = ?');
  const row = stmt.get(videoId) as any;

  if (!row) {
    return null;
  }

  return {
    videoId: row.videoId,
    fileUrl: row.fileUrl,
    duration: row.duration,
    createdAt: row.createdAt,
    viewCount: row.viewCount,
    completionCount: row.completionCount,
    completionPercentages: JSON.parse(row.completionPercentages || '[]'),
  };
}

/**
 * Increment view count
 */
export function incrementViewCount(videoId: string): void {
  const db = getDatabase();
  const stmt = db.prepare('UPDATE videos SET viewCount = viewCount + 1 WHERE videoId = ?');
  stmt.run(videoId);
}

/**
 * Add completion percentage
 */
export function addCompletionPercentage(videoId: string, percentage: number): void {
  const db = getDatabase();
  const video = getVideo(videoId);

  if (!video) {
    return;
  }

  const percentages = [...video.completionPercentages, percentage];
  const stmt = db.prepare(
    'UPDATE videos SET completionPercentages = ?, completionCount = ? WHERE videoId = ?'
  );

  stmt.run(JSON.stringify(percentages), percentages.length, videoId);
}

/**
 * Get all videos
 */
export function getAllVideos(): VideoMetadata[] {
  const db = getDatabase();
  const stmt = db.prepare('SELECT * FROM videos ORDER BY createdAt DESC');
  const rows = stmt.all() as any[];

  return rows.map((row) => ({
    videoId: row.videoId,
    fileUrl: row.fileUrl,
    duration: row.duration,
    createdAt: row.createdAt,
    viewCount: row.viewCount,
    completionCount: row.completionCount,
    completionPercentages: JSON.parse(row.completionPercentages || '[]'),
  }));
}

/**
 * Delete video by ID
 */
export function deleteVideo(videoId: string): void {
  const db = getDatabase();
  const stmt = db.prepare('DELETE FROM videos WHERE videoId = ?');
  stmt.run(videoId);
}
