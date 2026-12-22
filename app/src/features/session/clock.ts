import type { Database } from '../../data/database.types'

export type Session = Database['public']['Tables']['sessions']['Row']
export type Command = 'resume' | 'tick' | 'pause' | 'finish'
type Send = (row: Session, action: Command, seconds: number) => Promise<Session>
type Phase =
  | 'resuming'
  | 'counting'
  | 'paused'
  | 'offline'
  | 'confirming'
  | 'uncertain'
  | 'retry'
  | 'complete'
export type Progress = { row: Session; seconds: number; phase: Phase }

export function duration(seconds: number) {
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
}

// Only server replies update row. A foreground estimate is disposable, and
// an interruption always forces a new baseline even during an outstanding tick.
export class SessionClock {
  private start: number | null = null
  private active = false
  private connected = true
  private manual = false
  private busy: Command | null = null
  private failure: 'retry' | 'uncertain' | null = null
  private stopSeconds: number | null = null
  private retryFinish = 0
  private inTransit = 0

  constructor(
    private row: Session,
    private send: Send,
    private notify: (value: Progress) => void,
    private now: () => number = () => performance.now(),
  ) {}

  private elapsed() {
    if (this.start === null) return 0
    return Math.min(
      this.row.target_s - this.row.active_s,
      Math.max(0, Math.floor((this.now() - this.start) / 1000)),
    )
  }
  private wantsTime() {
    return this.active && this.connected && !this.manual
  }
  private show() {
    const phase: Phase = this.row.finished_at
      ? 'complete'
      : this.busy === 'finish'
        ? 'confirming'
        : this.failure === 'uncertain'
          ? 'uncertain'
          : !this.connected
            ? 'offline'
            : this.failure
              ? 'retry'
              : !this.wantsTime()
                ? 'paused'
                : this.start === null
                  ? 'resuming'
                  : 'counting'
    const estimate = this.connected ? this.inTransit + (this.stopSeconds ?? this.elapsed()) : 0
    const seconds = Math.max(0, this.row.target_s - this.row.active_s - estimate)
    this.notify({ row: this.row, phase, seconds })
  }
  environment(active: boolean, connected: boolean) {
    const reconnecting = !this.connected && connected
    this.active = active
    this.connected = connected
    if (!connected) {
      this.start = null
      this.stopSeconds = null
    } else if (reconnecting && this.failure === 'retry') this.failure = null
    this.pulse()
  }
  pause() {
    this.manual = true
    this.pulse()
  }
  resume() {
    this.manual = false
    if (this.failure === 'uncertain' && this.connected) {
      this.failure = null
      void this.issue('finish', this.retryFinish)
      return
    }
    if (this.failure === 'retry') this.failure = null
    this.pulse()
  }
  pulse() {
    if (!this.wantsTime() && this.start !== null) {
      this.stopSeconds = this.connected ? this.elapsed() : null
      this.start = null
    }
    if (!this.busy && !this.failure && this.connected && !this.row.finished_at) {
      const seconds = this.stopSeconds ?? this.elapsed()
      if (this.row.active_s + seconds >= this.row.target_s) {
        this.stopSeconds = null
        void this.issue('finish', seconds)
        return
      }
      if (this.stopSeconds !== null) {
        this.stopSeconds = null
        void this.issue('pause', seconds)
        return
      }
      if (this.wantsTime() && this.start === null) {
        void this.issue('resume', 0)
        return
      }
      if (seconds >= 15) {
        void this.issue('tick', seconds)
        return
      }
    }
    this.show()
  }
  private async issue(action: Command, seconds: number) {
    this.busy = action
    this.inTransit = seconds
    if (action === 'finish') this.retryFinish = seconds
    this.start = action === 'tick' ? this.now() : null
    this.show()
    try {
      const previous = this.row
      const next = await this.send(previous, action, seconds)
      if (next.user_id !== previous.user_id || next.id !== previous.id)
        throw Error('Account changed')
      this.row = next
      if (
        next.finished_at ||
        next.state !== 'running' ||
        (action !== 'resume' && next.tick_seq !== previous.tick_seq + 1)
      ) {
        this.start = null
        this.stopSeconds = null
        if (!next.finished_at && action !== 'pause') this.manual = true
      } else if (action === 'resume') {
        if (this.wantsTime()) this.start = this.now()
        else if (this.connected) this.stopSeconds = 0
      }
    } catch {
      this.start = null
      this.stopSeconds = null
      this.failure = action === 'finish' ? 'uncertain' : 'retry'
    } finally {
      this.busy = null
      this.inTransit = 0
      this.pulse()
    }
  }
}
