import * as fc from 'fast-check';
import { validateTrimRange, getDefaultTrimValues } from '@/lib/trimValidation';

/**
 * Feature: screen-recording-app, Property 3: Trim range validation
 * Validates: Requirements 3.2, 3.3
 *
 * For any trim operation, if start time is greater than or equal to end time,
 * the system SHALL reject the operation and display an error message.
 */
describe('Trim Validation Properties', () => {
  test('Property 3: Valid trim ranges are accepted', () => {
    // For any valid trim range, validation should return null
    fc.assert(
      fc.property(
        fc.tuple(
          fc.integer({ min: 0, max: 1000 }),
          fc.integer({ min: 1001, max: 2000 })
        ),
        ([startTime, endTime]) => {
          const videoDuration = 2000;
          const error = validateTrimRange(startTime, endTime, videoDuration);

          expect(error).toBeNull();
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  test('Property 3: Invalid ranges are rejected - start >= end', () => {
    // For any range where start >= end, validation should return an error
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 1000 }),
        (time) => {
          const videoDuration = 2000;
          const error = validateTrimRange(time, time, videoDuration);

          expect(error).not.toBeNull();
          expect(error).toContain('Start time must be less than end time');
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  test('Property 3: Invalid ranges are rejected - start > end', () => {
    // For any range where start > end, validation should return an error
    fc.assert(
      fc.property(
        fc.tuple(
          fc.integer({ min: 1001, max: 2000 }),
          fc.integer({ min: 0, max: 1000 })
        ),
        ([startTime, endTime]) => {
          const videoDuration = 2000;
          const error = validateTrimRange(startTime, endTime, videoDuration);

          expect(error).not.toBeNull();
          expect(error).toContain('Start time must be less than end time');
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  test('Property 3: Negative start time is rejected', () => {
    // For any negative start time, validation should return an error
    fc.assert(
      fc.property(
        fc.integer({ min: -1000, max: -1 }),
        (startTime) => {
          const videoDuration = 2000;
          const error = validateTrimRange(startTime, 100, videoDuration);

          expect(error).not.toBeNull();
          expect(error).toContain('Start time cannot be negative');
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  test('Property 3: End time exceeding duration is rejected', () => {
    // For any end time > duration, validation should return an error
    fc.assert(
      fc.property(
        fc.integer({ min: 2001, max: 3000 }),
        (endTime) => {
          const videoDuration = 2000;
          const error = validateTrimRange(100, endTime, videoDuration);

          expect(error).not.toBeNull();
          expect(error).toContain('End time cannot exceed video duration');
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  test('Property 3: Default trim values are valid', () => {
    // For any video duration, default values should be valid
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 10000 }),
        (videoDuration) => {
          const defaults = getDefaultTrimValues(videoDuration);
          const error = validateTrimRange(
            defaults.startTime,
            defaults.endTime,
            videoDuration
          );

          expect(error).toBeNull();
          expect(defaults.startTime).toBe(0);
          expect(defaults.endTime).toBeLessThanOrEqual(videoDuration);
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  test('Property 3: Boundary values are handled correctly', () => {
    // Test specific boundary cases
    const videoDuration = 100;

    // Valid: start at 0, end at duration
    expect(validateTrimRange(0, videoDuration, videoDuration)).toBeNull();

    // Valid: small range
    expect(validateTrimRange(0, 1, videoDuration)).toBeNull();

    // Invalid: start equals end
    expect(validateTrimRange(50, 50, videoDuration)).not.toBeNull();

    // Invalid: start > end
    expect(validateTrimRange(60, 50, videoDuration)).not.toBeNull();

    // Invalid: end > duration
    expect(validateTrimRange(0, 101, videoDuration)).not.toBeNull();

    // Invalid: negative start
    expect(validateTrimRange(-1, 50, videoDuration)).not.toBeNull();
  });
});
