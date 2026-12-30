import { LongTextChange, LongTextRecord } from '@linkedrecords/browser';

type Message = {
  attributeId: string;
  clientId: string;
  actorId: string;
  change: { changeset: string; changeId: string };
  updatedAt?: Date;
};

const ID = 'l-local';

/**
 * Stands in for a LinkedRecords server in the tests, the example and the docs. It
 * holds a single long text record in memory. The records it opens are the real ones
 * of the SDK, and it merges concurrent changes like the real server does.
 */
export class LocalServer {
  value: string;

  /** Messages which have been sent, but did not arrive yet. */
  pending = 0;

  private readonly latency: number;
  private readonly changes: LongTextChange[] = [];
  private readonly clients: ((message: Message) => void)[] = [];

  constructor(value: string, { latency = 0 }: { latency?: number } = {}) {
    this.value = value;
    this.latency = latency;
  }

  /** Opens the record like another browser would. */
  async openRecord(): Promise<LongTextRecord> {
    const clientId = `client-${Math.random()}`;

    const linkedRecords = {
      serverURL: new URL('http://localhost'),
      actorId: 'us-local',
      getRecordClientId: () => clientId,
      getAttributeClientId: () => clientId,
      fetch: async () => ({
        json: async () => ({
          value: this.value,
          changeId: String(this.changes.length),
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      }),
      handleConnectionError: (error: unknown) => {
        throw error;
      },
    };

    const bus = {
      subscribe: async (_url: string, id: string, _token: unknown, callback: (message: Message) => void) => {
        this.clients.push(callback);
        return [id, callback];
      },
      send: async (_url: string, _id: string, change: { toJSON(): Message }) => {
        const message = change.toJSON();
        this.deliver(() => this.receive(message));
      },
    };

    const record = new LongTextRecord(linkedRecords as never, bus as never, ID);
    await record.load();
    return record;
  }

  private receive(message: Message) {
    const missed = this.changes
      .slice(Number(message.change.changeId))
      .reduce<LongTextChange | null>((merged, change) => (merged ? merged.merge(change) : change), null);
    const changeset = LongTextChange.fromString(message.change.changeset).transformAgainst(missed, false).toString();
    const change = LongTextChange.fromString(changeset);

    this.value = change.apply(this.value);
    this.changes.push(change);

    const answer = { ...message, change: { changeset, changeId: String(this.changes.length) }, updatedAt: new Date() };
    this.clients.forEach((client) => this.deliver(() => client(answer)));
  }

  private deliver(message: () => void) {
    this.pending++;
    setTimeout(() => {
      this.pending--;
      message();
    }, this.latency);
  }
}
