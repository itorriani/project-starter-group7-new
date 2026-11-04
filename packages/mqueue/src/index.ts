import net, { Socket } from "net";
import { Queue } from "./queue.ts";
import { Client } from "./client/client.ts";
import { MessageFromClient } from "./client/message.ts";

const MQUEUE_IP = process.env.MQUEUE_IP || "0.0.0.0";
const MQUEUE_PORT = process.env.MQUEUE_PORT || "3099";

const server = net.createServer( handle_new_connection );

server.on("listening", () => {
  console.log("Server listening on ", server.address());
});

server.listen(parseInt(MQUEUE_PORT), MQUEUE_IP);

const queues: Map<string, Queue> = new Map();

function handle_new_connection(socket: Socket) {
  const newClient = new Client(socket);

  socket.on("data", (data: string | Buffer) => {
    const chunk : string = data.toString();
    const messages : string[] = newClient.buffer.receiveFromClient( chunk )
    for( const msg of messages) {
      handleMessage( newClient, msg);
    }
  });

  socket.on("close", ( hadError : boolean ) => {
    queues.values().forEach((q) => {
      q.removeConnection(newClient);
    })
  });
}

function handleMessage(client: Client, msg: string) {
  const [cmd, sheetId, ...rest] = JSON.parse(msg) as MessageFromClient;
  let q = queues.get(sheetId);

  switch (cmd) {
    case "SUBSCRIBE_QUEUE": {
      if (!q) {
        q = new Queue(sheetId);
        queues.set(sheetId, q);
      }
      q.addConnection(client);
      break;
    }
    default:
      if (q) {
        q.peers(client).forEach((peer: Client) => {
          peer.sendMsg(msg);
        });
      }
      break;
  }
}
