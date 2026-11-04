import { Socket } from "net";
import { MessageBuffer } from "./messageBuffer.ts";
import { sendTelnetMsgToSocket } from "./telnetUtility.ts";

export class Client {
  socket: Socket;
  buffer : MessageBuffer

  /// Send 'msg' to the client via Telnet. ('msg' should
  /// not include Telnet ending characters, i.e., CRLF).
  sendMsg( msg : string ) {
    sendTelnetMsgToSocket( this.socket, msg );
  }

  constructor( sock : Socket ) {
    this.socket = sock;
    this.buffer = new MessageBuffer();
  }
}
