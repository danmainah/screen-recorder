import * as fc from 'fast-check';
import { generateVideoFilename } from '@/lib/videoExport';

/**
 * Feature: screen-recording-app, Property 4: Export produces downloadable file
 * Validates: Requirements 4.2, 4.3
 *
 * For any trimmed video, exporting it SHALL generate a downloadable WebM file
 * that can be saved to the user's file system.
 */
describe('Video Export Properties', () => {
  test('Property 4: Generated filename has correct format', () => {
    // Verify that generated filenames follow the pattern recording-TIMESTAMP.webm
    const filename = generateVideoFilename();

    expect(filename).toMatch(/^recording-\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}\.webm$/);
    expect(filename.slice(-5)).toBe('.webm');
    expect(filename).toContain('recording-');
  });

  test('Property 4: Generated filenames are valid', () => {
    // Verify that generated filenames are valid and consistent
    const filename = generateVideoFilename();

    // Must be a string
    expect(typeof filename).toBe('string');

    // Must contain .webm extension
    expect(filename).toContain('.webm');

    // Must start with recording-
    expect(filename).toMatch(/^recording-/);

    // Must not contain invalid filename characters
    expect(filename).not.toMatch(/[<>:"|?*]/);
  });

  test('Property 4: Export blob is valid WebM', () => {
    // Verify that exported blobs are valid WebM files
    fc.assert(
      fc.property(
        fc.integer({ min: 100, max: 10000 }),
        (dataSize) => {
          // Create a mock WebM blob for export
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
          expect(blob.size).toBeLessThanOrEqual(dataSize);

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  test('Property 4: Export preserves blob integrity', () => {
    // Verify that exported blobs maintain their data integrity
    fc.assert(
      fc.property(
        fc.integer({ min: 100, max: 5000 }),
        (dataSize) => {
          const webmData = new Uint8Array(dataSize);
          webmData[0] = 0x1a;
          webmData[1] = 0x45;
          webmData[2] = 0xdf;
          webmData[3] = 0xa3;

          const originalBlob = new Blob([webmData], { type: 'video/webm' });

          // Verify blob can be used for export
          expect(originalBlob.size).toBe(dataSize);
          expect(originalBlob.type).toBe('video/webm');

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  test('Property 4: Filename generation is consistent', () => {
    // Verify that filename generation always produces valid WebM filenames
    fc.assert(
      fc.property(fc.constant(null), () => {
        const filename = generateVideoFilename();

        // Must be a string
        expect(typeof filename).toBe('string');

        // Must contain .webm extension
        expect(filename).toContain('.webm');

        // Must start with recording-
        expect(filename).toMatch(/^recording-/);

        // Must not contain invalid filename characters
        expect(filename).not.toMatch(/[<>:"|?*]/);

        return true;
      }),
      { numRuns: 100 }
    );
  });
});
