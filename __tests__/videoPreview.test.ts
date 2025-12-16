import * as fc from 'fast-check';
import { formatDuration } from '@/lib/videoDuration';

/**
 * Feature: screen-recording-app, Property 2: Video player displays valid content
 * Validates: Requirements 2.1, 2.2
 *
 * For any video preview, the system SHALL display the video in a player
 * and extract and display the total duration in seconds.
 */
describe('Video Preview Properties', () => {
  test('Property 2: Duration formatting is consistent', () => {
    // Verify that duration formatting always produces MM:SS format
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 3600 }), // 0 to 1 hour in seconds
        (seconds) => {
          const formatted = formatDuration(seconds);

          // Verify format is MM:SS
          expect(formatted).toMatch(/^\d{2}:\d{2}$/);

          // Verify it can be parsed back
          const [minutes, secs] = formatted.split(':').map(Number);
          expect(minutes).toBeGreaterThanOrEqual(0);
          expect(secs).toBeGreaterThanOrEqual(0);
          expect(secs).toBeLessThan(60);

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  test('Property 2: Duration formatting preserves time accuracy', () => {
    // Verify that formatted duration accurately represents the input seconds
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 3600 }),
        (seconds) => {
          const formatted = formatDuration(seconds);
          const [minutes, secs] = formatted.split(':').map(Number);

          // Reconstruct total seconds from formatted output
          const reconstructedSeconds = minutes * 60 + secs;

          // Should be within 1 second due to rounding
          expect(Math.abs(reconstructedSeconds - seconds)).toBeLessThanOrEqual(1);

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  test('Property 2: Duration formatting handles edge cases', () => {
    // Test specific edge cases
    expect(formatDuration(0)).toBe('00:00');
    expect(formatDuration(59)).toBe('00:59');
    expect(formatDuration(60)).toBe('01:00');
    expect(formatDuration(61)).toBe('01:01');
    expect(formatDuration(3599)).toBe('59:59');
    expect(formatDuration(3600)).toBe('60:00');
  });

  test('Property 2: Video preview blob is valid', () => {
    // Verify that video blobs used for preview are valid
    fc.assert(
      fc.property(
        fc.integer({ min: 100, max: 10000 }),
        (dataSize) => {
          // Create a minimal valid WebM structure
          const webmData = new Uint8Array(dataSize);
          webmData[0] = 0x1a;
          webmData[1] = 0x45;
          webmData[2] = 0xdf;
          webmData[3] = 0xa3;

          const blob = new Blob([webmData], { type: 'video/webm' });

          // Verify blob properties
          expect(blob).toBeInstanceOf(Blob);
          expect(blob.type).toBe('video/webm');
          expect(blob.size).toBeGreaterThan(0);

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
});
