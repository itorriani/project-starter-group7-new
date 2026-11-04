export type MessageToClients =
  [cmd: string, sheetId: string, ...args: object[]]

export type MessageFromClient =
  | MessageToClients
  | ["SUBSCRIBE_QUEUE", sheetId: string ]
