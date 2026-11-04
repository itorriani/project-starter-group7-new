import { TELNET_MSG_END } from "./telnetUtility.ts"

// Stores characters sent along the Telnet connection for a particular client.
export class MessageBuffer {
  // Message-in-progress being received from a client.
  buffer : string = ""

  // Receive 'chunk'. Return any full messages now contained in the
  // buffer, each message expected to end with a Telnet message-ending
  // character sequence, specifically CRLF ('\r\n').
  receiveFromClient( chunk : string ) : string[] {
    this.buffer += chunk;
    const splitMessages = this.buffer.split(TELNET_MSG_END);
    // Set 'this.buffer' to be the substring after the last delimiter (will be an empty string
    // if 'this.buffer' previous ended with 'TELNET_MSG_END'.
    this.buffer = splitMessages[splitMessages.length - 1];
    // If the delimiter doesn't exist, then splitMessages is a 1-element array
    return splitMessages.slice(0, -1).map(this.handleBackspaces);
  }

  /// Return a version of 'txt' where all contained backspaces
  /// are treated as delete-previous-character actions, e.g.,
  /// 'ca\bt' turns into 'ct' and 'abc\b\b\b\b\b' turns into ''.
  private handleBackspaces( txt : string ) : string {
    const charStack : string[] = [];
    for( const c of txt ) {
      if( c == '\b' ) {
        if( charStack.length ) {
          charStack.pop();
        }
      } else {
        charStack.push( c );
      }
    }
    return charStack.join( '' );
  }
}
