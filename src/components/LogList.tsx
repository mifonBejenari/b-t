import type { LogEntry, DiaperLog, FeedLog, SleepLog, MedsLog } from '../types';

interface Props {
  logs: LogEntry[];
  onRemove: (id: string) => void;
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

function DiaperItem({ log }: { log: DiaperLog }) {
  const icon = log.subType === 'pee' ? '💧' : log.subType === 'poo' ? '💩' : '💧💩';
  return (
    <div className="flex items-center gap-3">
      <div className="text-2xl">{icon}</div>
      <div className="flex-1">
        <div className="font-medium capitalize">
          {log.subType}
          {(log.subType === 'pee' || log.subType === 'both') && log.peeAmount && (
            <span className="text-text-light text-sm ml-2">pee: {log.peeAmount}</span>
          )}
          {(log.subType === 'poo' || log.subType === 'both') && (
            <>
              {log.pooAmount && <span className="text-text-light text-sm ml-2">poo: {log.pooAmount}</span>}
              {log.pooColor && <span className="text-text-light text-sm ml-1">({log.pooColor})</span>}
            </>
          )}
        </div>
        {log.note && <div className="text-sm text-text-light">{log.note}</div>}
      </div>
      <div className="text-sm text-text-light">{formatTime(log.time)}</div>
    </div>
  );
}

function FeedItem({ log }: { log: FeedLog }) {
  const detail =
    log.subType === 'breast'
      ? `${log.breastSide || ''} ${log.durationSeconds ? Math.floor(log.durationSeconds / 60) + 'm' : ''}`
      : `${log.volumeMl || 0}ml ${log.milkType || ''}`;

  return (
    <div className="flex items-center gap-3">
      <div className="text-2xl">{log.subType === 'breast' ? '🤱' : '🍼'}</div>
      <div className="flex-1">
        <div className="font-medium capitalize">
          {log.subType}
          <span className="text-text-light text-sm ml-2">{detail}</span>
        </div>
        {log.note && <div className="text-sm text-text-light">{log.note}</div>}
      </div>
      <div className="text-sm text-text-light">{formatTime(log.time)}</div>
    </div>
  );
}

function SleepItem({ log }: { log: SleepLog }) {
  const dur = log.durationMinutes;
  const durStr = dur ? (dur >= 60 ? `${Math.floor(dur / 60)}h ${dur % 60}m` : `${dur}m`) : 'ongoing';
  return (
    <div className="flex items-center gap-3">
      <div className="text-2xl">😴</div>
      <div className="flex-1">
        <div className="font-medium">
          Sleep <span className="text-text-light text-sm ml-2">{durStr}</span>
        </div>
        {log.note && <div className="text-sm text-text-light">{log.note}</div>}
      </div>
      <div className="text-sm text-text-light">{formatTime(log.startTime)}</div>
    </div>
  );
}

function MedsItem({ log }: { log: MedsLog }) {
  return (
    <div className="flex items-center gap-3">
      <div className="text-2xl">💊</div>
      <div className="flex-1">
        <div className="font-medium">
          {log.medicineName}
          <span className="text-text-light text-sm ml-2">{log.dosage}</span>
        </div>
        {log.note && <div className="text-sm text-text-light">{log.note}</div>}
      </div>
      <div className="text-sm text-text-light">{formatTime(log.time)}</div>
    </div>
  );
}

function getLogTime(log: LogEntry): string {
  return log.type === 'sleep' ? log.startTime : log.time;
}

export function LogList({ logs, onRemove }: Props) {
  if (logs.length === 0) {
    return (
      <div className="text-center py-12 text-text-light">
        <div className="text-4xl mb-2">📝</div>
        <p>No logs yet. Tap + to add one!</p>
      </div>
    );
  }

  // Group by date
  const grouped: Record<string, LogEntry[]> = {};
  for (const log of logs) {
    const key = formatDate(getLogTime(log));
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(log);
  }

  return (
    <div className="space-y-4">
      {Object.entries(grouped).map(([date, entries]) => (
        <div key={date}>
          <div className="text-sm font-semibold text-text-light mb-2 px-1">{date}</div>
          <div className="space-y-2">
            {entries.map((log) => (
              <div key={log.id} className="bg-card rounded-xl p-3 shadow-sm border border-border">
                {log.type === 'diaper' && <DiaperItem log={log} />}
                {log.type === 'feed' && <FeedItem log={log} />}
                {log.type === 'sleep' && <SleepItem log={log} />}
                {log.type === 'meds' && <MedsItem log={log} />}
                <div className="flex justify-end mt-1">
                  <button
                    onClick={() => onRemove(log.id)}
                    className="text-xs text-red-400 hover:text-red-600 transition-colors"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
