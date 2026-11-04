import net, { Socket } from "net";
import { Sparse, Value } from "@poly-sheets/types";
import { Client, MessageFromClient, MessageToClients } from "mqueue/client";
import { SheetCache } from "./sheet-cache.ts";

// CacheManager keeps an in-memory cache of sheet data
// in sync with caches in other processes. It does this
// by opening a socket to an mqueue process and sharing
// messages with peers through the mqueue. It uses
// mqueue's client interface (see import above)
//
export class CacheManager {
  sheetCache: SheetCache;
  client: Client;
  subscribedSheets: Set<string> = new Set();

  constructor(cache: SheetCache, qhost: string, qport: number) {
    const socket = new Socket();
    this.client = new Client(socket);
    this.sheetCache = cache;

    socket.connect(qport, qhost, () => {
      socket.on("data", (data: string | Buffer) => {
        const chunk : string = data.toString();
        const messages: string[] = this.client.buffer.receiveFromClient(chunk);
        for (const msg of messages) {
          this.handleMessage(JSON.parse(msg) as MessageToClients);
        }
      })
    })``
  }

  subscribeSheet(sheetId: string) {
    if (!this.subscribedSheets.has(sheetId)) {
      const msg: MessageFromClient = ["SUBSCRIBE_QUEUE", sheetId];
      console.log("Cache manager subscribing:", JSON.stringify(msg));
      this.client.sendMsg(JSON.stringify(msg));
      this.subscribedSheets.add(sheetId);
    }
  }

  // The messages sent back and forth are of two types:
  //
  // ["UPDATE_VALUES", sheetId, patch : Sparse<Value>]
  // ["UPDATE_FORMULAS", sheetId, patch : Sparse<string>]
  //
  // CacheManager listens for messages from mqueue and calls the
  // following methods on SheetCache to sync the cache:
  //
  // updateLocalValues
  // updateLocalFormulas
  //
  handleMessage(msg: MessageToClients) {
    const [cmd, sheetId, ...rest] = msg;
    console.log("Cache manager got:", JSON.stringify(msg));
    switch (cmd) {
      case "UPDATE_VALUES": {
        const patch = rest[0] as Sparse<Value>;

        // TODO: [Assignment 8] Update the cell values
        //        in the local cache using values from the patch

        break;
      }
      case "UPDATE_FORMULAS": {
        const patch = rest[0] as Sparse<string>;

        // TODO: [Assignment 8] Update the formulas
        //        in the local cache using strings from the patch

        break;
      }
      default:
        console.log("Unhandled message:", JSON.stringify(msg));
    }
  }
  // CacheManager provides the following methods which
  // send messages to mqueue, causing peers to sync their
  // caches:
  //
  // updateRemoteValues
  // updateRemoteFormulas
  // 
  updateRemoteValues(sheetId: string, patch: Sparse<Value>) {
    // TODO: [Assignment 8] send an "UPDATE_VALUES" message, using
    //       the mqueue client interface.
  }

  updateRemoteFormulas(sheetId: string, patch: Sparse<string>) {
    // TODO: [Assignment 8] send an "UPDATE_FORMULAS" message, using
    //       the mqueue client interface.
  }
}
