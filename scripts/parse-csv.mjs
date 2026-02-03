/**
 * Parses data.csv into a JSON array of LogEntry objects for seeding a test user.
 * Run: node scripts/parse-csv.mjs
 * Output: src/store/seed-data.json
 */

import { readFileSync, writeFileSync } from 'fs';
import { randomUUID } from 'crypto';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const csvPath = resolve(__dirname, '..', 'data.csv');
const outPath = resolve(__dirname, '..', 'src', 'store', 'seed-data.json');

const raw = readFileSync(csvPath, 'utf-8');
const lines = raw.split('\n').filter((l) => l.trim());

// Simple CSV parser that handles quoted fields
function parseCsvLine(line) {
  const fields = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      fields.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  fields.push(current.trim());
  return fields;
}

// Headers: Type, Start, End, Duration, Start Condition, Start Location, End Condition, Notes
const headers = parseCsvLine(lines[0]);
console.log('Headers:', headers);

function parseDateTime(str) {
  if (!str) return null;
  // Format: "2026-02-03 11:50" -> ISO string
  return new Date(str.replace(' ', 'T') + ':00').toISOString();
}

function parseDuration(str) {
  if (!str) return null;
  // Format: "01:33" -> minutes
  const [h, m] = str.split(':').map(Number);
  return h * 60 + m;
}

function parseBreastDuration(str) {
  if (!str) return null;
  // Format: "00:10R" or "00:10L" -> { seconds, side }
  // HH:MM format, so convert to total seconds
  const match = str.match(/^(\d{2}):(\d{2})([RL])$/);
  if (!match) return null;
  const totalSeconds = parseInt(match[1]) * 3600 + parseInt(match[2]) * 60;
  const side = match[3] === 'R' ? 'right' : 'left';
  return { seconds: totalSeconds, side };
}

function mapAmount(sizeStr) {
  if (!sizeStr) return 'medium';
  const lower = sizeStr.toLowerCase();
  if (lower === 'small' || lower === 'light') return 'light';
  if (lower === 'large' || lower === 'heavy') return 'heavy';
  return 'medium';
}

function parseDiaperCondition(endCondition) {
  // Patterns:
  // "Pee:large", "Poo:medium", "Dry"
  // "Both, pee:medium poo:large"
  // "Both"
  if (!endCondition) return { subType: 'pee', peeAmount: 'medium' };

  const lower = endCondition.toLowerCase();

  if (lower === 'dry') {
    return { subType: 'pee', peeAmount: 'light' };
  }

  if (lower.startsWith('both')) {
    const result = { subType: 'both', peeAmount: 'medium', pooAmount: 'medium' };
    const peeMatch = lower.match(/pee:(\w+)/);
    const pooMatch = lower.match(/poo:(\w+)/);
    if (peeMatch) result.peeAmount = mapAmount(peeMatch[1]);
    if (pooMatch) result.pooAmount = mapAmount(pooMatch[1]);
    return result;
  }

  if (lower.startsWith('poo')) {
    const match = lower.match(/poo:?(\w*)/);
    return { subType: 'poo', pooAmount: mapAmount(match?.[1]) };
  }

  if (lower.startsWith('pee')) {
    const match = lower.match(/pee:?(\w*)/);
    return { subType: 'pee', peeAmount: mapAmount(match?.[1]) };
  }

  return { subType: 'pee', peeAmount: 'medium' };
}

const logs = [];
let skipped = 0;

for (let i = 1; i < lines.length; i++) {
  const fields = parseCsvLine(lines[i]);
  const [type, start, end, duration, startCondition, startLocation, endCondition, notes] = fields;

  if (!type || !start) {
    skipped++;
    continue;
  }

  const id = randomUUID();

  try {
    switch (type) {
      case 'Feed': {
        const time = parseDateTime(start);
        if (!time) break;

        if (startLocation === 'Breast' || startLocation === 'Bottle' || (!startLocation && startCondition)) {
          const isBreast = startLocation === 'Breast' || (!startLocation && startCondition);

          if (isBreast) {
            // Parse breast side and duration from startCondition and endCondition
            let breastSide = undefined;
            let totalSeconds = 0;

            const rightParse = parseBreastDuration(startCondition);
            const leftParse = parseBreastDuration(endCondition);

            if (rightParse) {
              totalSeconds += rightParse.seconds;
              breastSide = rightParse.side;
            }
            if (leftParse) {
              totalSeconds += leftParse.seconds;
              if (!breastSide) breastSide = leftParse.side;
            }

            // If we still don't have duration, try from Duration column
            if (totalSeconds === 0 && duration) {
              const durMins = parseDuration(duration);
              if (durMins) totalSeconds = durMins * 60;
            }

            logs.push({
              id,
              type: 'feed',
              subType: 'breast',
              time,
              ...(breastSide && { breastSide }),
              ...(totalSeconds > 0 && { durationSeconds: totalSeconds }),
              ...(notes && { note: notes }),
            });
          } else {
            // Bottle feeding
            // startCondition has milk type (e.g. "Goat Milk")
            // endCondition has volume (e.g. "200ml")
            const milkType = startCondition || undefined;
            const volMatch = endCondition?.match(/(\d+)ml/);
            const volumeMl = volMatch ? parseInt(volMatch[1]) : undefined;

            logs.push({
              id,
              type: 'feed',
              subType: 'bottle',
              time,
              ...(volumeMl && { volumeMl }),
              ...(milkType && { milkType }),
              ...(notes && { note: notes }),
            });
          }
        } else if (startCondition && !startLocation) {
          // Bottle: startCondition = milk type, endCondition = volume
          const milkType = startCondition || undefined;
          const volMatch = endCondition?.match(/(\d+)ml/);
          const volumeMl = volMatch ? parseInt(volMatch[1]) : undefined;

          logs.push({
            id,
            type: 'feed',
            subType: 'bottle',
            time,
            ...(volumeMl && { volumeMl }),
            ...(milkType && { milkType }),
            ...(notes && { note: notes }),
          });
        }
        break;
      }

      case 'Sleep': {
        const startTime = parseDateTime(start);
        const endTime = parseDateTime(end);
        const durationMinutes = parseDuration(duration);
        if (!startTime) break;

        logs.push({
          id,
          type: 'sleep',
          startTime,
          ...(endTime && { endTime }),
          ...(durationMinutes && { durationMinutes }),
          ...(notes && { note: notes }),
        });
        break;
      }

      case 'Diaper': {
        const time = parseDateTime(start);
        if (!time) break;

        const diaper = parseDiaperCondition(endCondition);
        // startLocation sometimes has color info like "yellow", "brown", "Solid"
        const colorHint = startLocation?.toLowerCase();
        let pooColor = undefined;
        if (colorHint === 'yellow' || colorHint === 'green' || colorHint === 'brown' ||
            colorHint === 'black' || colorHint === 'red' || colorHint === 'white') {
          pooColor = colorHint;
        }
        // duration field sometimes has color too
        const durColor = duration?.toLowerCase();
        if (!pooColor && (durColor === 'yellow' || durColor === 'green' || durColor === 'brown' ||
            durColor === 'black' || durColor === 'red' || durColor === 'white')) {
          pooColor = durColor;
        }

        const log = {
          id,
          type: 'diaper',
          subType: diaper.subType,
          time,
        };
        if (diaper.subType === 'pee' || diaper.subType === 'both') {
          log.peeAmount = diaper.peeAmount;
        }
        if (diaper.subType === 'poo' || diaper.subType === 'both') {
          log.pooAmount = diaper.pooAmount;
          if (pooColor) log.pooColor = pooColor;
        }
        if (notes) log.note = notes;

        logs.push(log);
        break;
      }

      case 'Meds': {
        const time = parseDateTime(start);
        if (!time) break;

        // startCondition has dosage (e.g. "5drops")
        // startLocation has medicine name (e.g. "Fersinol")
        const dosage = startCondition || '';
        const medicineName = startLocation || 'Unknown';

        logs.push({
          id,
          type: 'meds',
          time,
          medicineName,
          dosage,
          ...(notes && { note: notes }),
        });
        break;
      }

      default:
        skipped++;
    }
  } catch (err) {
    console.error(`Error parsing line ${i + 1}: ${err.message}`);
    skipped++;
  }
}

console.log(`Parsed ${logs.length} logs, skipped ${skipped} lines`);
console.log(`Types: Feed=${logs.filter(l => l.type === 'feed').length}, Sleep=${logs.filter(l => l.type === 'sleep').length}, Diaper=${logs.filter(l => l.type === 'diaper').length}, Meds=${logs.filter(l => l.type === 'meds').length}`);

writeFileSync(outPath, JSON.stringify(logs, null, 2));
console.log(`Written to ${outPath}`);
