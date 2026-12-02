import { Client } from "./client/client.ts";

export class Queue {
  sheetId: string;
  connections: Client[] = [];

  constructor(sheetId: string) {
    this.sheetId = sheetId;
  }

  addConnection(client: Client) {
    this.connections.push(client);
  }

  removeConnection(client: Client) {
    const index = this.connections.findIndex((c) => c === client);
    if (index !== -1)
      this.connections.splice(index, 1)
  }

  peers(client: Client): Client[] {
    return this.connections.filter((peer) => peer !== client);
  }
}
