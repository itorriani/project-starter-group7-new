import net, { Socket } from "net";
import { RCKey, SerializedValue, Sparse, Value } from "@poly-sheets/types";
import { Client, MessageFromClient, MessageToClients } from "mqueue/client";
import { SheetCache } from "./sheet-cache.ts";
import { DAGComputeService } from "compute-svc";

// CacheManager keeps an in-memory cache of sheet data
// in sync with caches in other processes. It does this
// by opening a socket to an mqueue process and sharing
// messages with peers through the mqueue. It uses
// mqueue's client interface (see import above)
//
export class CacheManager {
  sheetCache: SheetCache;
  computeSvc: DAGComputeService;
  client: Client;
  subscribedSheets: Set<string> = new Set();

  constructor(
    cache: SheetCache,
    compSvc: DAGComputeService,
    qhost: string, qport: number
  ) {
    const socket = new Socket();
    this.client = new Client(socket);
    this.sheetCache = cache;
    this.computeSvc = compSvc;

    socket.connect(qport, qhost, () => {
      socket.on("data", (data: string | Buffer) => {
        const chunk : string = data.toString();
        const messages: string[] = this.client.buffer.receiveFromClient(chunk);
        for (const msg of messages) {
          this.handleMessage(JSON.parse(msg) as MessageToClients);
        }
      })
    })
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
        const patch = rest[0] as Sparse<SerializedValue>;

        // TODO: [Assignment 8] The message contains SerializedValues,
        //       which need to be converted to Values. You've done this
        //       several times before...
        //
        const values: Sparse<Value> = Object.fromEntries(
          Object.entries(patch).map(([key, sv]) => [key, Value.fromJSON(sv)])
);

        

        // TODO: [Assignment 8] Update the cell values
        //        (in the local cache only!) using values from the patch
        //
        // this.sheetCache...

        // the compute service has its own caching going on,
        // which we need to keep in sync :(

        this.sheetCache.updateLocalValues(sheetId, values);


        this.computeSvc.updateCache(sheetId, values);
        break;
      }
      case "UPDATE_FORMULAS": {
        const patch = rest[0] as Sparse<string>;

        // TODO: [Assignment 8] Update the formulas
        //        (in the local cache only!) using strings from the patch
        //
        this.sheetCache.updateLocalFormulas(sheetId, patch);

        // the compute service has its own caching going on,
        // which we need to keep in sync :(
        this.computeSvc.updateDAG(sheetId, patch);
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

      const msg: MessageFromClient = ["UPDATE_VALUES", sheetId, patch];
      this.client.sendMsg(JSON.stringify(msg));
  }

  updateRemoteFormulas(sheetId: string, patch: Sparse<string>) {
    // TODO: [Assignment 8] send an "UPDATE_FORMULAS" message, using
    //       the mqueue client interface.

      const msg: MessageFromClient = ["UPDATE_FORMULAS", sheetId, patch];
      this.client.sendMsg(JSON.stringify(msg));


  }
}
