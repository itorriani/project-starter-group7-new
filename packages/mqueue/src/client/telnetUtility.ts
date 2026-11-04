import { Socket } from "net";

export const TELNET_MSG_END : string = '\r\n'

export function sendTelnetMsgToSocket( socket : Socket, msg : string ) {
    socket.write(`${msg}${TELNET_MSG_END}`); // Telnet messages should end with CLRF
}
