import {
  PendingValue, RCKey,
  SerializedValue, Sheet, Sparse, Value, WithId
} from "@poly-sheets/types";
import { InMemorySheetService } from "sheet-svc";

// TODO: [Assignment 8] import CacheManager class
// import { CacheManager } from "./cache-manager.ts";

// SheetCache is used to maintain cached sheets
// in the memory of the compute service. The
// persistent storage of the sheets is provided by
// a remote storage service, only accessible via
// asynchronous REST requests. Once a sheet is
// in the cache, it can be operated on using the
// `interface SheetService` methods, which are
// inherited through `InMemorySheetService`.

export class SheetCache extends InMemorySheetService {

  // The URL of the sheets collection on the remote
  // storage service.
  baseUrl: string;

  // TODO: [Assignment 8] uncomment here to declare a
  //         CacheManager for the SheetCache
  // manager: CacheManager | null;

  constructor(
    host: string, port: number
  ) {
    super();
    this.baseUrl = `http://${host}:${port}/api/sheets`;
  }

  // add a CacheManager to an already constructed SheetCache
  addManager(manager: CacheManager) {
    this.manager = manager;
  }

  // Loads the cache with a new sheet. Used to store
  // the responses from the remote storage service
  loadCache(id: string, sheet: Sheet) {
    this.storedSheets[id] = sheet;

    // TODO: [Assignment 8] call `subscribeSheet` on
    //        the cache manager (if not null)
  }

  // ======== Assignment 8 ========
  //
  // Whenever SheetCache is updated, we also need to notify
  // the other SheetCaches in other compute instances that
  // the value has changed. So you need to override the definition
  // of `updateSheetValues` . Likewise, we will define
  // `updateSheetFormulas` to make sure the formulas are updated
  // in all caches.
  //

  updateSheetValues(
    id: string,
    patch: Sparse<Value>
  ) : Sparse<Value> | undefined {
    // TODO: [Assignment 8] call `updateRemoteValues`
    //        on the cache manager (if not null).  This will make sure
    //        all the other caches are in sync with this one
    //
    // this.manager...

    return this.updateLocalValues(id, patch)
  }

  updateSheetFormulas(
    id: string,
    patch: Sparse<string>
  ) {
    // TODO: [Assignment 8] call `updateRemoteFormulas`
    //        on the cache manager (if not null).  This will make sure
    //        all the other caches are in sync with this one
    //
    // this.manager...

    return this.updateLocalFormulas(id, patch)
  }

  // ======== Assignment 8 ========
  //
  // We are extending SheetService, and will soon override the
  // definition of `updateSheetValues` to also send messages to
  // the other caches. But we still need access to functions
  // which only affect the local caches. So you will need to
  // define two new methods. (We called these methods above)
  //
  // - updateLocalValues
  // - updateLocalFormulas

  updateLocalValues(id: string, values: Sparse<Value>) : Sparse<Value> | undefined {
    // TODO: [Assignment 8] call InMemorySheetService's version
    //         of updateSheetValues and return the result. You
    //         can access the method by using `super` instead of `this`
    //
    // return ...;
  }

  updateLocalFormulas(id: string, formulas: Sparse<string>) {
    const sheet = this.getSheetById(id);
    if ( sheet ) {
      if (!sheet.formulas) sheet.formulas = {};

      // TODO: [Assignment 8] Add each of the formulas to
      //        `sheets.formulas`. (Hint: you've written this
      //        code already in `updatesheetValuesRemote` below.
      //        Find that code and move it here.)

      // TODO: [Assignment 8] create a Sparse<Value> with all cells
      //        that now have formulas, setting the value to pending.
      //        (Hint: find your code in `updateValuesRemote` and
      //         move it here.)
      const pendingValues: Sparse<Value> = {}; // <- your code here

      // TODO: [Assignment 8] Call `this.updateLocalValues`
      //        to set the values to pending where there are
      //        new formulas, (Hint, again move the code from below.)

    }

    return formulas;
  }

  // ======== Assignment 7 ========
  //
  // Add asynchronous versions of addSheetById, and
  // updateSheetValues, which make REST requests to
  // the storage service and cache the results. It is
  // very important to make sure the SheetCache data
  // (what is accessed through `this`) remains in
  // sync with what's in the database (accessed through
  // REST).

  async addSheetRemote(sheet: Sheet): Promise<WithId<Sheet>> {

    // TODO: Define the following variables, used in the `fetch`
    //       call below. The fetch should make the appropriate
    //       REST request to create a sheet in the remote storage
    //       service.

    const url = "";  // <- replace with the correct url
    const method = ""; // <- replace with the correct method
    const headers = {
      // add the correct headers
    };
    const body = ""; // <- replace with the correct body

    return fetch(url, { method, headers, body })
      .then((res) => {
        // TODO: check the status and (if successful)
        //       return the JSON body
      })
      .then((json: object) => {

        const { cells, id } = json as {
          cells: SerializedValue[][];
          id: string;
        };

        const sheet: WithId<Sheet> = {
          // TODO: convert the JSON response body into a
          //       proper sheet. You need to convert all
          //       SerializedValues in `json.cells` to Values
          //       (required by `interface Sheet`). See
          //       the helper function below.
        };

        // TODO: Store the resulting sheet in the
        //   cache, using `this.loadCache` (see above).
        //
        // this.loadCache(...)

        // return the sheet to resolve the Promise
        return sheet;
      })
  }

  async getSheetByIdRemote(id: string): Promise<Sheet> {

    // TODO: check whether the sheet is in the cache.
    //       You can do this synchronously. If it is
    //       cached, return an already-resolved Promise.
    //
    // const cached = ...; // get the sheet
    // if (cached) return Promise.resolve(cached);

    // TODO: Set up the REST request to get the sheet from
    //       the remote storage service.

    const url = "";  // replace with correct URL

    return fetch(url)
      .then((res) => {
        // TODO: check status and (if successful)
        //   return the json body
      })
      .then((json: unknown) => {
        const { cells } = json as { cells: SerializedValue[][] };

        const sheet = {
           // TODO: convert the JSON response body into a
           //       proper sheet. You need to convert all
           //       SerializedValues in `json.cells` to Values
           //       (required by `interface Sheet`). See
           //       the helper function below.
        };

        // TODO: Store the resulting sheet in the
        //   cache, using `this.loadCache` (see above).
        //
        // this.loadCache(...)

        // return the sheet to resolve the Promise
        return sheet;
      });
  }

  async updateSheetValuesRemote(
    id: string,
    patch: Sparse<SerializedValue>
  ): Promise<
    Sparse<Value>
    | { values: Sparse<Value>, formulas: Sparse<string>}
  > {
    // We can't cache partial sheets, so start by ensuring
    // the whole sheet is in the cache. Since that may
    // require making a REST request, we need to
    // `await` the result.
    const sheet = await this.getSheetByIdRemote(id);

    // TODO: Set up the REST request to make the updates
    //   on the remote storage service.

    const url = ""; // <- replace with the correct URL
    const method = ""; // <- replace with the correct method
    const headers = {
      // add the correct headers
    };
    const body = ""; // <- replace with the correct body

    return fetch(url, { method, headers, body })
      .then((res) => {
        //check status and return the json body
      })
      .then((json: object) => {
        const changes = json as Sparse<SerializedValue> |
        { values: Sparse<SerializedValue>, formulas: Sparse<string> };
        let serializedValues: Sparse<SerializedValue> =
          "values" in changes ? changes.values : changes;
        const formulas: Sparse<string> =
          "formulas" in changes ? changes.formulas : {};

        // TODO: Convert each SerializedValue in serializedValues
        //   to a Value, which is a Sparse<Value>

        const values: Sparse<Value> = {}; // <- replace with your code

        // TODO: Keep the cached sheet in sync with changes made
        //       on the remote. Use the `SheetService` interface on
        //       `this` to update the cache with `values`
        //
        // this. ... ; // call a method on SheetService

        // Now we will address the formulas in the cache. This is
        // trickier because of the interactions between formulas
        // and values ... the remote storage service does not
        // persist values computed by the compute service from
        // formulas. There are three cases to consider:
        //
        // 1. a cell's formula was updated
        // 2. a cell which had a value now has a formula
        // 3. a cell which had a formula now has a value
        //
        // `SheetService` does not provide an interface for
        // updating `formulas`. (Maybe it should.)  But we
        // can directly mutate the `sheet.formulas` object.

        // Add any new formulas to cache
        if (Object.keys(formulas).length > 0) {
          if (!sheet.formulas) sheet.formulas = {} as Sparse<string>;
          // TODO: add each of the formulas to `sheet.formulas`. You
          //       may do this by looping through all entries
          //       in `formulas`. Or, for a quick way, look up the
          //       JS function `Object.assign()`
          //
          // TODO: [Assignment 8] Remove the above code for adding each of
          //      the formulas to `sheet.formulas` if you haven't
          //      already. (It should now be in `updateLocalFormulas`)
          //
          // TODO: [Assignment 8] Have any added/modified formulas
          //      reflected in the local cache, as well as in any other
          //      caches, using the cache manager. We defined updateSheetFormulas
          //      above to do just that, so call it here.
          //
          // this...
        }

        // Remove formulas which have changed to values
        Object.keys(values).forEach((key) => {
          if (sheet.formulas && key as RCKey in sheet.formulas) {
            // TODO: remove the entry for `key` in `sheet.formulas`
          }
        });

        // A Sparse<Value> with all cells that have formulas:
        const pendingValues: Sparse<Value> = Object.fromEntries( Object.keys(formulas)
          .map((key) => [key, new PendingValue()]) );

        // TODO: Update the cached sheet with the values for cells
        //       that are now pending calculation.
        //
        // this. ... ; // call a method on SheetService

        // TODO: [Assignment 8] Remove the above call and the definition of
        //      `pendingValues` if you haven't already. They are now done in
        //      `updateLocalFormulas`

        // Resolve the promise with the new values and formulas
        if ("formulas" in changes) {
          return { values, formulas };
        } else {
          return values;
        }
      });
  }
}


// helper functions

function convertCellValues(cells: SerializedValue[][]): Value[][] {
  return cells.map(
    (row) => row.map(
      (v) => Value.fromJSON(v)
    ));
}
