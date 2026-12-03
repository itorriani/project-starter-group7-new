import express, { Request, Response } from "express";
import path from "node:path";
import fs from "node:fs/promises";
import { Sheet, WithId, newSheet } from "@poly-sheets/types";
import apiProxy from "./proxy.ts"
import { readCSV } from "./csv.ts";
import websockets from "./websockets.ts";
import wsServer from "./ws-server.ts";
import { LoadBalancer } from "./lb.ts";

// TODO: [Assignment 2] add this import:
//
//   import createRouter from "./api.ts"

// TODO: [Assignment 7] remove (or comment out)
//       the router import above, and uncomment the
//       following:
//
// import apiProxy from "./proxy.ts";

// TODO: [Assignment 4] add these imports:
//
//   import websockets from "./websockets.ts"
//   import wsServer from "./ws-server.ts";

const port = process.env.PORT || 3000;
const host = process.env.APP_IP || "0.0.0.0";

// Get the IP:Port for both compute services from environment
const computeHost1 = process.env.COMPUTE_IP_1 || "0.0.0.0";
const computePort1 = parseInt(process.env.COMPUTE_PORT_1 || "3002");
const computeHost2 = process.env.COMPUTE_IP_2 || "0.0.0.0";
const computePort2 = parseInt(process.env.COMPUTE_PORT_2 || "3004");

// TODO: [Assignment 8] Create a load balancer for the two
//     compute hosts. See lb.ts for the format of the
//     configuration object.
//
// const computeLB = new LoadBalancer(...);
const computeLB = new LoadBalancer([
  { host: computeHost1, port: computePort1 },
  { host: computeHost2, port: computePort2 },
]);

const useSPA = !!process.env.STATIC;
const publicDir = path.resolve("public");
const staticDir = path.resolve(process.env.STATIC || "public");
const templateDir = path.resolve(process.env.TEMPLATES || "public/templates");

const app = express();


// TODO: [Assignment 7] remove or comment out the above
//       definitions for sheetService and computeService

app.use(express.static(
  staticDir,
  useSPA ? { index: false } : {}
));
app.use(express.urlencoded()); // for parsing application/x-www-form-urlencoded

// TODO: [Assignment 2] create a router by calling createRouter.
//
// const router = ...;

// TODO: [Assignment 2] Have `app` use `router` to handle
//       all requests which begin with `/api`. Note that 
//       this cause the later "app.get("/app/:id..." call
//       from Assignment 1 to have no effect.
//
// app.use( /*   */ );

// TODO: [Assignment 7] Replace the above app.use with the following
//       line to proxy those to the compute service
//
// app.use("/api", apiProxy(computeHost, parseInt(computePort)));
app.use("/api", apiProxy(computeLB));

if (useSPA) {
  // Explicitly send public/index.html for /, regardless of STATIC value
  app.get("/", (req: Request, res: Response) => {
    res.sendFile("index.html", {root: publicDir});
  });

  // Send index.html in STATIC directory for any route starting with /app
  app.get(/\/app(.*)/, (req: Request, res: Response) => {
    res.sendFile("index.html", { root: staticDir });
  });
}


app.post("/app", (req: Request, res: Response) => {
  const { sheetName, nrows, ncols, template } = req.body;

  if (!template) {
    const columns = ncols ? parseInt(ncols) : 10;
    const rows = nrows ? parseInt(nrows) : 50;
    const name = sheetName || "New Sheet";

    const sheet = newSheet(columns, rows, name);
    redirectToSheet(sheet);

  } else {
    readCSV(template as string, templateDir)
      .then((sheet) => {
        redirectToSheet(sheet);
      })
      .catch((err: Error) => {
        res.status(404).send(`Error: file not found`);
      });
  }

  function redirectToSheet(sheet: Sheet) {

    // TODO: [Assignment 7]
    //       Change this function so it takes a 'Sheet', not a 'WithID<Sheet>'.
    // 
    //       Before you can redirect, you need
    //       to use the REST API on the Compute Host and have
    //       it create the Sheet. Use `fetch()` to make a POST request
    //       to `/api/sheets` on the Compute Host. Send the
    //       `sheet` in the body of your POST.
    //
    //       The response from that request will contain an `id`,
    //       which you can then use to redirect users, as before.
    //       Move the following line to inside the `.then()` and
    //       edit it to use the id from the response.

    const { host, port } = computeLB.chooseTarget();
    const url = `http://${host}:${port}/api/sheets`;
    fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sheet),
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Compute service returned ${res.status}`);
        }
        return res.json();
      })
      .then((json: { id: string }) => {
        res.redirect(`/app/${json.id}`);
      })
      .catch((err: Error) => {
        console.log("Error creating sheet:", err);
        res.status(500).send(`Error: could not create sheet`);
      });
  }
});

// Assignment 7: You can remove this route instead of updating
//       it for the new services architecture. It hasn't been
//       used since Assignment 1 (server-side rendering).

app.get("/app/:id", (req: Request, res: Response) => {
  //        ==== Assignment 1 ===
  // TODO: Declare the variable `id`. Initialize it to the
  //       string which occurred in place of `:id` in the URL.
  //
  // const id = ...

  // TODO: Using `id`, get the corresponding sheet from the
  //       sheetService
  //
  const sheet = undefined; // <- replace with your code

  // TODO: Check for sheet not found, in
  //       which case send the appropriate error status code

  // TODO: Render the template to an HTML-formatted 'string'
  //       using 'viewSheet.ts'.
  //
  // const html = ...;

  // TODO: send the html string as the HTTP response

});

// Start the server
const server = app.listen(port, () => {
  const showServerLocMsg : string = 
  `Server listening at port ${port} at IPv4 0.0.0.0`;
  console.log( showServerLocMsg );  
});
websockets(server, wsServer(computeLB));


// TODO: [Assignment 7] Update the above wsServer to pass it
//     the IP and Port for the Compute Host. See ws-server.ts
//     for more changes there.
