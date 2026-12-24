// Compiles a dart2wasm-generated main module from `source` which can then
// be instantiated via the `instantiate` method.
//
// `source` needs to be a `Response` object (or promise thereof) e.g. created
// via the `fetch()` JS API.
export async function compileStreaming(source) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(
      await _compileStreaming(source, builtins), builtins);
}

// Compiles a dart2wasm-generated wasm module from `bytes` which is then
// instantiable via the `instantiate` method.
export async function compile(bytes) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(await WebAssembly.compile(bytes, builtins), builtins);
}

let _isCompileStreamingSupported;
async function _compileStreaming(source, builtins) {
  _isCompileStreamingSupported ??= WebAssembly.compileStreaming(
    new Response(
      new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,2,23,1,14,119,97,115,109,58,106,115,45,115,116,114,105,110,103,4,99,97,115,116,0,0]),
      {headers: {'Content-Type': 'application/wasm'}},
    ),
    builtins,
  ).then(() => false, (e) => e instanceof WebAssembly.CompileError);
  if (await _isCompileStreamingSupported) {
    return WebAssembly.compileStreaming(source, builtins);
  }
  return WebAssembly.compile(await (await source).arrayBuffer(), builtins);
}

class CompiledApp {
  constructor(module, builtins) {
    this.module = module;
    this.builtins = builtins;
  }

  // The second argument is an options object containing:
  // `loadDeferredModules` is a JS function that takes an array of module names
  //   matching wasm files produced by the dart2wasm compiler. It also takes a
  //   callback that should be invoked for each loaded module with 2 arguments:
  //   (1) the module name, (2) the loaded module in a format supported by
  //   `WebAssembly.compile` or `WebAssembly.compileStreaming`. The callback
  //   returns a Promise that resolves when the module is instantiated.
  //   loadDeferredModules should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  // `loadDeferredId` is a JS function that takes load ID produced by the
  //   compiler when the `use-load-ids` option is passed. Each load ID maps to
  //   one or more wasm files as specified in the emitted JSON file. It also
  //   takes a callback that should be invoked for each loaded module with 2
  //   arguments: (1) the module name, (2) the loaded module in a format
  //   supported by `WebAssembly.compile` or `WebAssembly.compileStreaming`.
  //   The callback returns a Promise that resolves when the module is
  //   instantiated.
  //   loadDeferredId should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  async instantiate(additionalImports, {loadDeferredModules, loadDeferredId} = {}) {
    let dartInstance;

    // Prints to the console
    function printToConsole(value) {
      if (typeof dartPrint == "function") {
        dartPrint(value);
        return;
      }
      if (typeof console == "object" && typeof console.log != "undefined") {
        console.log(value);
        return;
      }
      if (typeof print == "function") {
        print(value);
        return;
      }

      throw "Unable to print message: " + value;
    }

    // A special symbol attached to functions that wrap Dart functions.
    const jsWrappedDartFunctionSymbol = Symbol("JSWrappedDartFunction");

    function finalizeWrapper(dartFunction, wrapped) {
      wrapped.dartFunction = dartFunction;
      wrapped[jsWrappedDartFunctionSymbol] = true;
      return wrapped;
    }

    // Imports
    const dart2wasm = {
            AB: x0 => new Uint8Array(x0),
      AC: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      AD: x0 => x0.height,
      AE: x0 => x0.computedStyleMap(),
      AF: x0 => x0.clientX,
      AG: x0 => new Uint8Array(x0),
      AH: (x0,x1) => x0.postMessage(x1),
      AI: (x0,x1) => { x0.type = x1 },
      AJ: x0 => x0.r,
      AK: (o, a) => o / a,
      AL: x0 => x0.pathname,
      AM: (x0,x1) => x0.read(x1),
      AN: x0 => x0.offsetHeight,
      AO: x0 => x0.decode(),
      AP: x0 => x0.cancel(),
      AQ: x0 => x0.ctrlKey,
      AR: x0 => ({video: x0}),
      AS: x0 => x0.videoHeight,
      AT: (x0,x1) => { x0.oncancel = x1 },
      AU: x0 => new Event(x0),
      B: s => printToConsole(s),
      BB: x0 => new Uint8ClampedArray(x0),
      BC: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      BD: x0 => x0.width,
      BE: (x0,x1) => x0.get(x1),
      BF: x0 => x0.changedTouches,
      BG: (x0,x1,x2) => x0.slice(x1,x2),
      BH: (x0,x1) => ({kind: x0,table: x1}),
      BI: (x0,x1) => { x0.name = x1 },
      BJ: x0 => x0.c,
      BK: (x0,x1,x2) => x0.sqlite3_column_int64(x1,x2),
      BL: x0 => x0.getDirectory(),
      BM: (x0,x1,x2) => x0.read(x1,x2),
      BN: x0 => x0.offsetWidth,
      BO: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      BP: x0 => x0.body,
      BQ: x0 => x0.isComposing,
      BR: (x0,x1) => ({width: x0,height: x1}),
      BS: x0 => x0.videoWidth,
      BT: (x0,x1) => { x0.onchange = x1 },
      BU: x0 => x0.type,
      C: Function.prototype.call.bind(Number.prototype.toString),
      CB: x0 => new Int16Array(x0),
      CC: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      CD: x0 => x0.screen,
      CE: (o, p) => p in o,
      CF: x0 => x0.key,
      CG: (x0,x1) => x0.decode(x1),
      CH: () => new AbortController(),
      CI: (x0,x1) => { x0.placeholder = x1 },
      CJ: x0 => x0.p,
      CK: (x0,x1,x2) => x0.sqlite3_column_type(x1,x2),
      CL: x0 => x0.storage,
      CM: () => globalThis.WebAssembly,
      CN: x0 => x0.stopPropagation(),
      CO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      CP: (x0,x1) => x0.get(x1),
      CQ: x0 => x0.code,
      CR: (x0,x1,x2) => ({width: x0,height: x1,facingMode: x2}),
      CS: x0 => x0.stream,
      CT: x0 => x0.type,
      CU: x0 => x0.orientation,
      D: Function.prototype.call.bind(BigInt.prototype.toString),
      DB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI16ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      DC: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      DD: o => {
        if (o === null || o === undefined) return 0;
        if (typeof(o) === 'string') return 1;
        return 2;
      },
      DE: (x0,x1) => { x0.textContent = x1 },
      DF: x0 => x0.identifier,
      DG: (x0,x1) => x0.adoptText(x1),
      DH: () => ({}),
      DI: (x0,x1) => { x0.scrollTop = x1 },
      DJ: x0 => x0.i,
      DK: (x0,x1) => x0.sqlite3_column_count(x1),
      DL: () => globalThis.navigator,
      DM: x0 => x0.href,
      DN: x0 => x0.disabled,
      DO: (x0,x1,x2) => x0.addEventListener(x1,x2),
      DP: x0 => x0.headers,
      DQ: x0 => x0.repeat,
      DR: (x0,x1) => x0.getUserMedia(x1),
      DS: x0 => x0.play(),
      DT: x0 => x0.lastModified,
      DU: x0 => x0.screen,
      E: (exn) => {
        let stackString = exn.toString();
        let frames = stackString.split('\n');
        let drop = 4;
        if (frames[0].startsWith('Error')) {
            drop += 1;
        }
        return frames.slice(drop).join('\n');
      },
      EB: x0 => new Uint16Array(x0),
      EC: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      ED: x0 => x0.tabIndex,
      EE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      EF: x0 => x0.touches,
      EG: x0 => x0.first(),
      EH: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      EI: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      EJ: x0 => x0.port1,
      EK: (x0,x1) => x0.sqlite3_last_insert_rowid(x1),
      EL: (x0,x1) => globalThis.fetch(x0,x1),
      EM: (x0,x1) => x0.openCursor(x1),
      EN: (x0,x1) => { x0.min = x1 },
      EO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      EP: x0 => x0.localStorage,
      EQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      ER: x0 => x0.deviceId,
      ES: x0 => x0.paused,
      ET: x0 => x0.name,
      EU: x0 => x0.torch,
      F: () => new Error().stack,
      FB: x0 => new Int32Array(x0),
      FC: (x0,x1) => x0.querySelector(x1),
      FD: (x0,x1) => x0.contains(x1),
      FE: x0 => x0.matches,
      FF: x0 => x0.pressure,
      FG: x0 => x0.next(),
      FH: (x0,x1,x2,x3) => x0.request(x1,x2,x3),
      FI: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      FJ: (x0,x1) => x0.sqlite3_changes(x1),
      FK: (x0,x1,x2,x3,x4,x5,x6) => x0.dart_sqlite3_create_function_v2(x1,x2,x3,x4,x5,x6),
      FL: (x0,x1) => x0.sqlite3session_delete(x1),
      FM: x0 => x0.arrayBuffer(),
      FN: (x0,x1) => { x0.max = x1 },
      FO: x0 => x0.send(),
      FP: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      FQ: x0 => globalThis.Wakelock.toggle(x0),
      FR: x0 => x0.getCapabilities(),
      FS: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      FT: (x0,x1) => x0.item(x1),
      FU: x0 => x0.extraAssets,
      G: s => JSON.stringify(s),
      GB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      GC: (x0,x1) => x0.item(x1),
      GD: x0 => x0.activeElement,
      GE: (x0,x1) => x0.matchMedia(x1),
      GF: x0 => x0.tiltY,
      GG: x0 => x0.current(),
      GH: x0 => x0.name,
      GI: s => {
        if (/[[\]{}()*+?.\\^$|]/.test(s)) {
            s = s.replace(/[[\]{}()*+?.\\^$|]/g, '\\$&');
        }
        return s;
      },
      GJ: (x0,x1,x2) => x0.transaction(x1,x2),
      GK: (x0,x1,x2,x3) => x0.sqlite3_result_error(x1,x2,x3),
      GL: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      GM: () => globalThis.Blob,
      GN: (x0,x1) => { x0.disabled = x1 },
      GO: x0 => x0.status,
      GP: x0 => x0.history,
      GQ: (x0,x1) => x0.appendChild(x1),
      GR: () => ({}),
      GS: (x0,x1,x2,x3,x4) => x0.getImageData(x1,x2,x3,x4),
      GT: x0 => x0.length,
      GU: x0 => x0.fontManifest,
      H: Function.prototype.call.bind(Number.prototype.toString),
      HB: x0 => new Uint32Array(x0),
      HC: x0 => x0.length,
      HD: x0 => x0.parentNode,
      HE: x0 => x0.matches,
      HF: x0 => x0.tiltX,
      HG: (x0,x1) => new Intl.v8BreakIterator(x0,x1),
      HH: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      HI: x0 => x0.keyCode,
      HJ: x0 => x0.close(),
      HK: (x0,x1,x2) => x0.sqlite3_result_subtype(x1,x2),
      HL: (x0,x1) => x0.unregister(x1),
      HM: x0 => x0.value,
      HN: (x0,x1) => { x0.scrollLeft = x1 },
      HO: x0 => x0.response,
      HP: x0 => x0.href,
      HQ: x0 => x0.id,
      HR: (x0,x1) => x0.applyConstraints(x1),
      HS: (x0,x1,x2) => x0.readBarcodes(x1,x2),
      HT: x0 => x0.files,
      HU: x0 => x0.assetManifest,
      I: Function.prototype.call.bind(String.prototype.indexOf),
      IB: x0 => new Float32Array(x0),
      IC: (x0,x1) => x0.querySelectorAll(x1),
      ID: x0 => x0.tagName,
      IE: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      IF: x0 => x0.pointerType,
      IG: x0 => x0.v8BreakIterator,
      IH: (o, p, v) => o[p] = v,
      II: (x0,x1) => x0.scrollIntoView(x1),
      IJ: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      IK: (x0,x1,x2,x3,x4) => x0.sqlite3_result_blob64(x1,x2,x3,x4),
      IL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      IM: x0 => x0.key,
      IN: (x0,x1) => { x0.spellcheck = x1 },
      IO: (x0,x1,x2) => x0.setRequestHeader(x1,x2),
      IP: (x0,x1) => new WebSocket(x0,x1),
      IQ: (x0,x1) => x0.createElement(x1),
      IR: (x0,x1) => { x0.whiteBalanceMode = x1 },
      IS: x0 => x0.text,
      IT: x0 => x0.target,
      IU: x0 => x0.buildConfig,
      J: (s, p, i) => s.lastIndexOf(p, i),
      JB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      JC: (x0,x1) => x0.getAttribute(x1),
      JD: x0 => x0.target,
      JE: f => f.dartFunction,
      JF: x0 => x0.pointerId,
      JG: () => globalThis.Intl,
      JH: (o,s,v) => o[s] = v,
      JI: x0 => x0.multiViewEnabled,
      JJ: x0 => x0.commit(),
      JK: (x0,x1,x2,x3,x4) => x0.sqlite3_result_text(x1,x2,x3,x4),
      JL: x0 => new FinalizationRegistry(x0),
      JM: x0 => x0.continue(),
      JN: (x0,x1) => { x0.disabled = x1 },
      JO: (x0,x1) => { x0.responseType = x1 },
      JP: x0 => x0.reason,
      JQ: (x0,x1) => { x0.id = x1 },
      JR: x0 => x0.whiteBalanceMode,
      JS: x0 => x0.format,
      JT: (x0,x1) => x0.replaceChildren(x1),
      JU: (x0,x1) => new OffscreenCanvas(x0,x1),
      K: o => String(o),
      KB: x0 => new Float64Array(x0),
      KC: x0 => x0.remove(),
      KD: x0 => x0.clientY,
      KE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      KF: x0 => x0.getCoalescedEvents(),
      KG: (x0,x1) => x0.segment(x1),
      KH: () => Symbol("jsBoxedDartObjectProperty"),
      KI: (x0,x1) => x0.replaceWith(x1),
      KJ: x0 => x0.abort(),
      KK: (x0,x1,x2) => x0.sqlite3_result_double(x1,x2),
      KL: () => globalThis.FinalizationRegistry,
      KM: x0 => x0.error,
      KN: (x0,x1) => x0.getItem(x1),
      KO: () => new XMLHttpRequest(),
      KP: x0 => x0.code,
      KQ: (x0,x1) => { x0.src = x1 },
      KR: (x0,x1) => { x0.exposureMode = x1 },
      KS: x0 => x0.bytes,
      KT: x0 => x0.click(),
      KU: x0 => x0.assetBase,
      L: (exn) => {
        if (exn instanceof Error) {
          return exn.stack;
        } else {
          return null;
        }
      },
      LB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF64ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      LC: (x0,x1) => x0.appendChild(x1),
      LD: x0 => x0.clientX,
      LE: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      LF: s => s.trimLeft(),
      LG: x0 => x0.index,
      LH: (x0,x1) => x0.call(x1),
      LI: (x0,x1) => { x0.className = x1 },
      LJ: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      LK: (x0,x1,x2) => x0.sqlite3_result_int64(x1,x2),
      LL: x0 => x0.exports,
      LM: x0 => x0.result,
      LN: x0 => x0.sessionStorage,
      LO: () => new FileReader(),
      LP: (x0,x1,x2) => x0.close(x1,x2),
      LQ: (x0,x1) => { x0.async = x1 },
      LR: x0 => x0.exposureMode,
      LS: x0 => x0.y,
      LT: (x0,x1,x2) => x0.setAttribute(x1,x2),
      LU: x0 => x0.loader,
      M: o => o === undefined,
      MB: x0 => new ArrayBuffer(x0),
      MC: (x0,x1) => x0.append(x1),
      MD: (x0,x1,x2) => x0.addEventListener(x1,x2),
      ME: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      MF: (x0,x1) => x0[x1],
      MG: x0 => x0.next(),
      MH: x0 => x0.abort(),
      MI: (x0,x1) => { x0.tabIndex = x1 },
      MJ: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      MK: (x0,x1) => x0.sqlite3_result_null(x1),
      ML: x0 => x0.call(),
      MM: (x0,x1) => globalThis.IDBKeyRange.bound(x0,x1),
      MN: () => globalThis.window,
      MO: (x0,x1) => x0.readAsArrayBuffer(x1),
      MP: (x0,x1) => x0.close(x1),
      MQ: (x0,x1) => { x0.charset = x1 },
      MR: (x0,x1) => { x0.focusMode = x1 },
      MS: x0 => x0.x,
      MT: (x0,x1) => { x0.accept = x1 },
      MU: () => globalThis._flutter,
      N: () => globalThis.Promise.resolve(),
      NB: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      NC: (x0,x1,x2,x3) => x0.setProperty(x1,x2,x3),
      ND: (x0,x1,x2) => x0.setAttribute(x1,x2),
      NE: (o, i) => o[i],
      NF: x0 => x0.index,
      NG: x0 => x0.value,
      NH: x0 => x0.locks,
      NI: (x0,x1) => { x0.action = x1 },
      NJ: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      NK: (x0,x1) => x0.sqlite3_value_blob(x1),
      NL: x0 => x0.instance,
      NM: x0 => x0.length,
      NN: Function.prototype.call.bind(DataView.prototype.getBigUint64),
      NO: x0 => x0.result,
      NP: x0 => x0.close(),
      NQ: (x0,x1) => { x0.type = x1 },
      NR: x0 => x0.focusMode,
      NS: x0 => x0.bottomLeft,
      NT: (x0,x1) => { x0.multiple = x1 },
      O: (x0,x1) => x0.then(x1),
      OB: (x0,x1,x2) => new DataView(x0,x1,x2),
      OC: x0 => x0.style,
      OD: (x0,x1) => x0.closest(x1),
      OE: o => o.length,
      OF: s => s.toUpperCase(),
      OG: x0 => x0.done,
      OH: () => globalThis.navigator,
      OI: (x0,x1) => { x0.method = x1 },
      OJ: (x0,x1) => { x0.onerror = x1 },
      OK: (x0,x1) => x0.sqlite3_value_bytes(x1),
      OL: (x0,x1,x2) => x0.instantiateStreaming(x1,x2),
      OM: (x0,x1) => x0.get(x1),
      ON: x0 => x0.close(),
      OO: () => new XMLHttpRequest(),
      OP: (x0,x1) => x0.send(x1),
      OQ: (x0,x1) => x0.querySelector(x1),
      OR: x0 => x0.enumerateDevices(),
      OS: x0 => x0.bottomRight,
      OT: (x0,x1) => { x0.type = x1 },
      P: (c) =>
      queueMicrotask(() => dartInstance.exports.$invokeCallback(c)),
      PB: (o, p) => o[p],
      PC: x0 => x0.debugShowSemanticsNodes,
      PD: (ms, c) =>
      setTimeout(() => dartInstance.exports.$invokeCallback(c),ms),
      PE: o => {
        if (o === undefined) return 1;
        var type = typeof o;
        if (type === 'boolean') return 2;
        if (type === 'number') return 3;
        if (type === 'string') return 4;
        if (o instanceof Array) return 5;
        if (ArrayBuffer.isView(o)) {
          if (o instanceof Int8Array) return 6;
          if (o instanceof Uint8Array) return 7;
          if (o instanceof Uint8ClampedArray) return 8;
          if (o instanceof Int16Array) return 9;
          if (o instanceof Uint16Array) return 10;
          if (o instanceof Int32Array) return 11;
          if (o instanceof Uint32Array) return 12;
          if (o instanceof Float32Array) return 13;
          if (o instanceof Float64Array) return 14;
          if (o instanceof DataView) return 15;
        }
        if (o instanceof ArrayBuffer) return 16;
        // Feature check for `SharedArrayBuffer` before doing a type-check.
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
            return 17;
        }
        if (o instanceof Promise) return 18;
        return 19;
      },
      PF: x0 => x0.pop(),
      PG: (o, m, a) => o[m].apply(o, a),
      PH: x0 => new Worker(x0),
      PI: (x0,x1) => { x0.noValidate = x1 },
      PJ: x0 => new DOMException(x0),
      PK: (x0,x1) => x0.sqlite3_value_text(x1),
      PL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      PM: (x0,x1) => x0.index(x1),
      PN: x0 => x0.height,
      PO: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      PP: x0 => x0.readyState,
      PQ: x0 => x0.head,
      PR: x0 => x0.deviceId,
      PS: x0 => x0.topRight,
      PT: (x0,x1) => x0.getAttribute(x1),
      Q: (x0,x1) => x0.didCreateEngineInitializer(x1),
      QB: (o) => new DataView(o.buffer, o.byteOffset, o.byteLength),
      QC: o => o,
      QD: (handle) => clearTimeout(handle),
      QE: x0 => x0.language,
      QF: x0 => x0.flags,
      QG: x0 => x0.iterator,
      QH: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      QI: x0 => x0.click(),
      QJ: x0 => x0.error,
      QK: (x0,x1) => x0.sqlite3_value_double(x1),
      QL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      QM: x0 => x0.openKeyCursor(),
      QN: x0 => x0.width,
      QO: x0 => x0.send(),
      QP: (x0,x1) => { x0.binaryType = x1 },
      QQ: () => globalThis.Wakelock.enabled(),
      QR: x0 => x0.kind,
      QS: x0 => x0.topLeft,
      QT: (x0,x1) => x0.debug(x1),
      R: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      RB: Function.prototype.call.bind(Object.getOwnPropertyDescriptor(DataView.prototype, 'byteLength').get),
      RC: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'boolean') return 1;
        return 2;
      },
      RD: x0 => x0.maxTouchPoints,
      RE: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      RF: (a, s) => a.join(s),
      RG: () => globalThis.Symbol,
      RH: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      RI: (x0,x1) => x0.getElementsByClassName(x1),
      RJ: (x0,x1) => { x0.onabort = x1 },
      RK: (x0,x1) => x0.sqlite3_value_int64(x1),
      RL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3,x4) { return wasmFunction(f,arguments.length,x0,x1,x2,x3,x4) }),
      RM: x0 => x0.primaryKey,
      RN: (x0,x1,x2,x3,x4,x5) => x0.createImageBitmap(x1,x2,x3,x4,x5),
      RO: x0 => x0.type,
      RP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      RQ: (x0,x1) => x0.canShare(x1),
      RR: x0 => x0.mediaDevices,
      RS: x0 => x0.position,
      RT: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      S: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      SB: o => o.byteOffset,
      SC: (x0,x1) => x0.warn(x1),
      SD: x0 => x0.platform,
      SE: () => globalThis.window.FinalizationRegistry,
      SF: (x0,x1) => x0.error(x1),
      SG: (x0,x1) => new Intl.Segmenter(x0,x1),
      SH: (x0,x1) => x0.postMessage(x1),
      SI: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      SJ: (x0,x1) => { x0.oncomplete = x1 },
      SK: (x0,x1) => x0.sqlite3_value_type(x1),
      SL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      SM: (x0,x1,x2) => x0.open(x1,x2),
      SN: (x0,x1,x2) => x0.createImageBitmap(x1,x2),
      SO: x0 => x0.response,
      SP: (x0,x1) => { x0.onmessage = x1 },
      SQ: (x0,x1) => x0.share(x1),
      SR: x0 => x0.facingMode,
      SS: x0 => x0.isValid,
      ST: x0 => ({createScriptURL: x0}),
      T: (x0,x1) => ({initializeEngine: x0,autoStart: x1}),
      TB: o => o.buffer,
      TC: x0 => x0.console,
      TD: s => new Date(s * 1000).getTimezoneOffset() * 60,
      TE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      TF: () => globalThis.console,
      TG: x0 => x0.Segmenter,
      TH: (x0,x1) => { x0.onerror = x1 },
      TI: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF64ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      TJ: (x0,x1) => x0.objectStore(x1),
      TK: (x0,x1,x2) => x0.sqlite3_extended_result_codes(x1,x2),
      TL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      TM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      TN: (x0,x1) => x0.createImageBitmap(x1),
      TO: (x0,x1) => { x0.responseType = x1 },
      TP: (x0,x1,x2,x3,x4,x5) => ({method: x0,headers: x1,body: x2,credentials: x3,redirect: x4,signal: x5}),
      TQ: x0 => x0.message,
      TR: x0 => x0.mediaDevices,
      TS: (x0,x1,x2,x3) => ({formats: x0,tryHarder: x1,tryRotate: x2,tryInvert: x3}),
      TT: (x0,x1,x2) => x0.createPolicy(x1,x2),
      U: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      UB: Function.prototype.call.bind(DataView.prototype.getUint8),
      UC: () => globalThis.window,
      UD: Date.now,
      UE: x0 => new window.FinalizationRegistry(x0),
      UF: s => s.trimRight(),
      UG: x0 => x0.buffer,
      UH: x0 => x0.terminate(),
      UI: (x0,x1) => x0.dispatchEvent(x1),
      UJ: (x0,x1) => x0.sqlite3_get_autocommit(x1),
      UK: (x0,x1,x2,x3,x4) => x0.sqlite3_open_v2(x1,x2,x3,x4),
      UL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      UM: (x0,x1) => { x0.onupgradeneeded = x1 },
      UN: x0 => new Blob(x0),
      UO: x0 => x0.vendor,
      UP: (x0,x1) => globalThis.fetch(x0,x1),
      UQ: (x0,x1,x2) => ({files: x0,title: x1,text: x2}),
      UR: () => globalThis.BarcodeDetector.getSupportedFormats(),
      US: (x0,x1,x2) => ({tryHarder: x0,tryRotate: x1,tryInvert: x2}),
      UT: (x0,x1) => x0.createScriptURL(x1),
      V: x0 => new Promise(x0),
      VB: (b, o) => new DataView(b, o),
      VC: (o, c) => o instanceof c,
      VD: (x0,x1) => x0.contains(x1),
      VE: (x0,x1) => x0.unregister(x1),
      VF: x0 => x0.blur(),
      VG: x0 => x0.wasmMemory,
      VH: (x0,x1) => { x0.onmessage = x1 },
      VI: (x0,x1) => x0.createEvent(x1),
      VJ: (x0,x1) => x0.sqlite3_finalize(x1),
      VK: x0 => x0.sqlite3_initialize(),
      VL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      VM: x0 => ({autoIncrement: x0}),
      VN: x0 => x0.close(),
      VO: x0 => x0.navigator,
      VP: (x0,x1) => x0.get(x1),
      VQ: (x0,x1) => ({files: x0,text: x1}),
      VR: x0 => x0.reset,
      VS: () => globalThis.ZXingWASM,
      VT: (x0,x1) => { x0.nonce = x1 },
      W: (x0,x1,x2) => x0.call(x1,x2),
      WB: (b, o, l) => new DataView(b, o, l),
      WC: (x0,x1) => x0.exec(x1),
      WD: (decoder, codeUnits) => decoder.decode(codeUnits),
      WE: x0 => x0.preventDefault(),
      WF: x0 => x0.button,
      WG: () => globalThis.window._flutter_skwasmInstance,
      WH: o => {
        const proto = Object.getPrototypeOf(o);
        return proto === Object.prototype || proto === null;
      },
      WI: (x0,x1,x2,x3) => x0.initEvent(x1,x2,x3),
      WJ: (x0,x1) => x0.sqlite3_reset(x1),
      WK: (x0,x1,x2,x3) => x0.dart_sqlite3_register_vfs(x1,x2,x3),
      WL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      WM: (x0,x1,x2) => x0.createObjectStore(x1,x2),
      WN: (x0,x1,x2,x3,x4) => ({type: x0,data: x1,premultiplyAlpha: x2,colorSpaceConversion: x3,preferAnimation: x4}),
      WO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      WP: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      WQ: (x0,x1) => ({files: x0,title: x1}),
      WR: x0 => x0.stopContinuousDecode,
      WS: (x0,x1) => { x0.height = x1 },
      WT: (x0,x1) => x0.querySelectorAll(x1),
      X: (constructor, args) => {
        const factoryFunction = constructor.bind.apply(
            constructor, [null, ...args]);
        return new factoryFunction();
      },
      XB: Function.prototype.call.bind(DataView.prototype.getFloat64),
      XC: x0 => x0.length,
      XD: () => new TextDecoder("utf-8", {fatal: true}),
      XE: x0 => x0.parent,
      XF: (x0,x1) => x0.prepend(x1),
      XG: () => new TextDecoder(),
      XH: o => Object.keys(o),
      XI: x0 => x0.readText(),
      XJ: x0 => x0.buffer,
      XK: (x0,x1,x2) => globalThis.Atomics.wait(x0,x1,x2),
      XL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      XM: x0 => ({unique: x0}),
      XN: x0 => new window.ImageDecoder(x0),
      XO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      XP: (x0,x1) => x0.forEach(x1),
      XQ: x0 => ({files: x0}),
      XR: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      XS: (x0,x1) => { x0.width = x1 },
      XT: (x0,x1) => x0.item(x1),
      Y: x0 => new Array(x0),
      YB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float64Array) return 1;
        return 2;
      },
      YC: (x0,x1) => { x0.lastIndex = x1 },
      YD: () => new TextDecoder("utf-8", {fatal: false}),
      YE: x0 => x0.timeStamp,
      YF: x0 => x0.parentElement,
      YG: (map, o, v) => map.set(o, v),
      YH: (x0,x1,x2,x3) => x0.pushState(x1,x2,x3),
      YI: x0 => x0.clipboard,
      YJ: (x0,x1) => x0.sqlite3_errstr(x1),
      YK: (x0,x1) => globalThis.Atomics.load(x0,x1),
      YL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      YM: (x0,x1,x2,x3) => x0.createIndex(x1,x2,x3),
      YN: x0 => x0.name,
      YO: (x0,x1,x2) => x0.addEventListener(x1,x2),
      YP: x0 => x0.statusText,
      YQ: (x0,x1) => ({title: x0,text: x1}),
      YR: (x0,x1,x2,x3) => x0.call(x1,x2,x3),
      YS: x0 => x0.height,
      YT: x0 => x0.nonce,
      Z: o => [o],
      ZB: Function.prototype.call.bind(DataView.prototype.setFloat64),
      ZC: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      ZD: (a, i, v) => a[i] = v,
      ZE: (x0,x1) => x0.hasAttribute(x1),
      ZF: x0 => x0.innerHeight,
      ZG: (map, o) => map.get(o),
      ZH: x0 => x0.history,
      ZI: (x0,x1) => x0.writeText(x1),
      ZJ: (x0,x1) => x0.sqlite3_errmsg(x1),
      ZK: (x0,x1,x2) => globalThis.Atomics.notify(x0,x1,x2),
      ZL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      ZM: (x0,x1) => x0.createObjectStore(x1),
      ZN: x0 => x0.repetitionCount,
      ZO: x0 => x0.visibilityState,
      ZP: x0 => x0.url,
      ZQ: x0 => ({text: x0}),
      ZR: x0 => x0.text,
      ZS: x0 => x0.width,
      ZT: x0 => x0.length,
      a: (o0, o1) => [o0, o1],
      aB: (t, s) => t.set(s),
      aC: o => o instanceof RegExp,
      aD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI8ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      aE: x0 => x0.type,
      aF: x0 => x0.innerWidth,
      aG: () => new WeakMap(),
      aH: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      aI: x0 => x0.unlock(),
      aJ: (x0,x1) => x0.sqlite3_error_offset(x1),
      aK: (x0,x1,x2) => globalThis.Atomics.store(x0,x1,x2),
      aL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      aM: x0 => x0.oldVersion,
      aN: x0 => x0.frameCount,
      aO: (x0,x1) => x0.matchMedia(x1),
      aP: x0 => x0.status,
      aQ: (x0,x1) => x0.key(x1),
      aR: x0 => x0.barcodeFormat,
      aS: (x0,x1) => { x0.srcObject = x1 },
      aT: (x0,x1) => { x0.src = x1 },
      b: (o0, o1, o2) => [o0, o1, o2],
      bB: Function.prototype.call.bind(DataView.prototype.setFloat32),
      bC: (string, times) => string.repeat(times),
      bD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI16ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      bE: (x0,x1) => x0.getModifierState(x1),
      bF: x0 => x0.height,
      bG: (d, digits) => d.toFixed(digits),
      bH: x0 => x0.state,
      bI: (x0,x1) => x0.lock(x1),
      bJ: (x0,x1) => x0.sqlite3_extended_errcode(x1),
      bK: (x0,x1,x2) => x0.setInt32(x1,x2),
      bL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      bM: () => globalThis.indexedDB,
      bN: x0 => x0.selectedTrack,
      bO: x0 => x0.platform,
      bP: x0 => x0.getReader(),
      bQ: x0 => x0.length,
      bR: x0 => x0.rawBytes,
      bS: x0 => ({willReadFrequently: x0}),
      bT: x0 => x0.trustedTypes,
      c: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      cB: Function.prototype.call.bind(DataView.prototype.getFloat32),
      cC: x0 => x0.dotAll,
      cD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      cE: x0 => x0.buttons,
      cF: x0 => x0.width,
      cG: x0 => x0.maxHeight,
      cH: x0 => x0.state,
      cI: x0 => x0.orientation,
      cJ: (x0,x1) => x0.sqlite3_step(x1),
      cK: (x0,x1,x2) => x0.setBigInt64(x1,x2),
      cL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      cM: (x0,x1) => ({name: x0,length: x1}),
      cN: x0 => x0.completed,
      cO: x0 => x0.userAgent,
      cP: x0 => x0.read(),
      cQ: x0 => x0.document,
      cR: x0 => x0.y,
      cS: (x0,x1,x2) => x0.getContext(x1,x2),
      cT: () => globalThis.console,
      d: (x0,x1,x2) => { x0[x1] = x2 },
      dB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      dC: x0 => x0.unicode,
      dD: (s) => +s,
      dE: x0 => x0.ctrlKey,
      dF: x0 => x0.clientHeight,
      dG: x0 => x0.maxWidth,
      dH: (x0,x1) => x0.go(x1),
      dI: (x0,x1) => x0.querySelector(x1),
      dJ: (x0,x1,x2,x3,x4) => x0.dart_sqlite3_bind_blob(x1,x2,x3,x4),
      dK: (x0,x1,x2) => new DataView(x0,x1,x2),
      dL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      dM: (x0,x1) => x0.update(x1),
      dN: x0 => x0.ready,
      dO: x0 => x0.matches,
      dP: x0 => x0.value,
      dQ: x0 => x0.getTracks(),
      dR: x0 => x0.x,
      dS: () => new BarcodeDetector(),
      dT: x0 => x0.trustedTypes,
      e: o => o,
      eB: Function.prototype.call.bind(DataView.prototype.getUint32),
      eC: x0 => x0.ignoreCase,
      eD: s => {
        if (!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(s)) {
          return NaN;
        }
        return parseFloat(s);
      },
      eE: x0 => x0.getBoundingClientRect(),
      eF: x0 => x0.clientWidth,
      eG: x0 => x0.minHeight,
      eH: x0 => x0.hash,
      eI: (x0,x1) => { x0.title = x1 },
      eJ: (x0,x1) => x0.dart_sqlite3_malloc(x1),
      eK: () => globalThis.Uint8Array,
      eL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      eM: x0 => x0.name,
      eN: x0 => x0.tracks,
      eO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      eP: x0 => x0.done,
      eQ: x0 => x0.stop(),
      eR: x0 => x0.resultPoints,
      eS: x0 => ({formats: x0}),
      eT: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      f: (o, p) => o[p],
      fB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      fC: x0 => x0.multiline,
      fD: s => s.trim(),
      fE: x0 => x0.y,
      fF: x0 => x0.isConnected,
      fG: x0 => x0.minWidth,
      fH: x0 => x0.location,
      fI: (x0,x1) => x0.vibrate(x1),
      fJ: (x0,x1,x2,x3,x4) => x0.dart_sqlite3_bind_text(x1,x2,x3,x4),
      fK: x0 => x0.communicationBuffer,
      fL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      fM: x0 => globalThis.IDBKeyRange.only(x0),
      fN: () => globalThis.window.ImageDecoder,
      fO: (x0,x1) => x0.removeItem(x1),
      fP: x0 => x0.cancel(),
      fQ: (x0,x1) => { x0.transform = x1 },
      fR: x0 => x0.message,
      fS: x0 => new BarcodeDetector(x0),
      fT: x0 => { globalThis.onGoogleLibraryLoad = x0 },
      g: () => globalThis,
      gB: Function.prototype.call.bind(DataView.prototype.getInt32),
      gC: (string, token) => string.split(token),
      gD: x0 => x0.classList,
      gE: x0 => x0.x,
      gF: x0 => x0.head,
      gG: x0 => x0.debugSkipFontRetryDelay,
      gH: x0 => x0.search,
      gI: x0 => x0.content,
      gJ: (x0,x1,x2,x3) => x0.sqlite3_bind_double(x1,x2,x3),
      gK: () => globalThis.Int32Array,
      gL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      gM: (x0,x1,x2) => x0.put(x1,x2),
      gN: x0 => x0.close(),
      gO: (x0,x1,x2) => x0.setItem(x1,x2),
      gP: x0 => x0.body,
      gQ: x0 => x0.style,
      gR: x0 => x0.videoElement,
      gS: (x0,x1) => x0.detect(x1),
      gT: () => globalThis.removeSplashFromWeb(),
      h: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      hB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      hC: o => o instanceof Array,
      hD: x0 => x0.relatedTarget,
      hE: x0 => x0.top,
      hF: (x0,x1) => { x0.content = x1 },
      hG: x0 => x0.status,
      hH: x0 => x0.pathname,
      hI: x0 => x0.document,
      hJ: (x0,x1,x2,x3) => x0.sqlite3_bind_int64(x1,x2,x3),
      hK: x0 => x0.byteLength,
      hL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      hM: (x0,x1) => x0.getKey(x1),
      hN: x0 => x0.naturalHeight,
      hO: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      hP: x0 => x0.headers,
      hQ: x0 => x0.getVideoTracks(),
      hR: x0 => x0.decodeContinuously,
      hS: x0 => x0.rawValue,
      hT: x0 => x0.label,
      i: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      iB: o => o instanceof Uint16Array,
      iC: (a, i) => a[i],
      iD: x0 => x0.hasFocus(),
      iE: x0 => x0.left,
      iF: (x0,x1) => { x0.name = x1 },
      iG: (x0,x1,x2) => x0.set(x1,x2),
      iH: (x0,x1) => x0.querySelectorAll(x1),
      iI: (x0,x1) => x0.getRandomValues(x1),
      iJ: x0 => globalThis.BigInt(x0),
      iK: x0 => x0.synchronizationBuffer,
      iL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      iM: (x0,x1) => x0.delete(x1),
      iN: x0 => x0.naturalWidth,
      iO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      iP: x0 => x0.signal,
      iQ: x0 => x0.getSettings(),
      iR: (x0,x1) => new ZXing.BrowserMultiFormatReader(x0,x1),
      iS: x0 => x0.format,
      iT: (o) => Array.isArray(o) || o instanceof Array,
      j: (x0,x1) => ({addView: x0,removeView: x1}),
      jB: Function.prototype.call.bind(DataView.prototype.getUint16),
      jC: a => a.length,
      jD: x0 => x0.shiftKey,
      jE: x0 => x0.scrollTop,
      jF: (x0,x1) => x0.removeChild(x1),
      jG: x0 => x0.arrayBuffer(),
      jH: (x0,x1) => x0.removeProperty(x1),
      jI: () => globalThis.crypto,
      jJ: (o, a) => o + a,
      jK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      jL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      jM: (x0,x1) => x0.put(x1),
      jN: (x0,x1) => { x0.src = x1 },
      jO: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      jP: x0 => x0.baseURI,
      jQ: x0 => x0.facingMode,
      jR: (x0,x1) => ({width: x0,height: x1}),
      jS: x0 => x0.y,
      jT: x0 => x0.facingMode,
      k: (l, r) => l === r,
      kB: o => o instanceof Int16Array,
      kC: (x0,x1) => x0.test(x1),
      kD: x0 => x0.body,
      kE: x0 => x0.offsetTop,
      kF: x0 => x0.firstChild,
      kG: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof ArrayBuffer) return 1;
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
          return 2;
        }
        return 3;
      },
      kH: (x0,x1) => x0.add(x1),
      kI: l => new DataView(new ArrayBuffer(l)),
      kJ: (o, a) => o * a,
      kK: (x0,x1,x2) => x0.postMessage(x1,x2),
      kL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      kM: (x0,x1,x2) => x0.postMessage(x1,x2),
      kN: x0 => x0.displayHeight,
      kO: x0 => x0.close(),
      kP: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9) => x0.drawImage(x1,x2,x3,x4,x5,x6,x7,x8,x9),
      kQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      kR: (x0,x1,x2) => ({width: x0,height: x1,facingMode: x2}),
      kS: x0 => x0.x,
      kT: (x0,x1) => ({video: x0,audio: x1}),
      l: x0 => x0.random(),
      lB: Function.prototype.call.bind(DataView.prototype.getInt16),
      lC: x0 => x0.userAgent,
      lD: x0 => x0.visibilityState,
      lE: x0 => x0.scrollLeft,
      lF: x0 => x0.viewConstraints,
      lG: (x0,x1) => x0.fetch(x1),
      lH: x0 => x0.data,
      lI: () => {
        return typeof process != "undefined" &&
               Object.prototype.toString.call(process) == "[object process]" &&
               process.platform == "win32"
      },
      lJ: (x0,x1,x2) => x0.sqlite3_bind_null(x1,x2),
      lK: x0 => new SharedArrayBuffer(x0),
      lL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      lM: x0 => x0.randomUUID(),
      lN: x0 => x0.displayWidth,
      lO: x0 => x0.closed,
      lP: (x0,x1) => x0.getContext(x1),
      lQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      lR: x0 => x0.facingMode,
      lS: x0 => x0.cornerPoints,
      lT: (x0,x1,x2) => x0.translate(x1,x2),
      m: o => o,
      mB: o => o instanceof Uint8ClampedArray,
      mC: x0 => x0.navigator,
      mD: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      mE: x0 => x0.offsetLeft,
      mF: x0 => x0.hostElement,
      mG: x0 => x0.fontFallbackBaseUrl,
      mH: (x0,x1) => x0.removeAttribute(x1),
      mI: () => {
        // On browsers return `globalThis.location.href`
        if (globalThis.location != null) {
          return globalThis.location.href;
        }
        return null;
      },
      mJ: (x0,x1) => x0.sqlite3_bind_parameter_count(x1),
      mK: (x0,x1,x2,x3) => ({clientVersion: x0,root: x1,synchronizationBuffer: x2,communicationBuffer: x3}),
      mL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      mM: () => globalThis.crypto,
      mN: x0 => x0.duration,
      mO: (x0,x1) => { x0.href = x1 },
      mP: (x0,x1) => { x0.height = x1 },
      mQ: (x0,x1) => x0.append(x1),
      mR: x0 => x0.height,
      mS: x0 => x0.body,
      mT: (x0,x1,x2) => x0.scale(x1,x2),
      n: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'number') return 1;
        return 2;
      },
      nB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      nC: Function.prototype.call.bind(String.prototype.toLowerCase),
      nD: x0 => x0.disconnect(),
      nE: x0 => x0.offsetParent,
      nF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      nG: (handle) => clearInterval(handle),
      nH: (x0,x1) => { x0.value = x1 },
      nI: (o, p) => p in o,
      nJ: (x0,x1) => x0.sqlite3_stmt_isexplain(x1),
      nK: x0 => x0.close(),
      nL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3,x4) { return wasmFunction(f,arguments.length,x0,x1,x2,x3,x4) }),
      nM: x0 => x0.port2,
      nN: (x0,x1) => ({frameIndex: x0,completeFramesOnly: x1}),
      nO: x0 => x0.location,
      nP: (x0,x1) => { x0.width = x1 },
      nQ: (x0,x1) => { x0.onpause = x1 },
      nR: x0 => x0.width,
      nS: x0 => globalThis.URL.revokeObjectURL(x0),
      nT: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      o: () => globalThis.Math,
      oB: Function.prototype.call.bind(DataView.prototype.setInt32),
      oC: Object.is,
      oD: x0 => new Intl.Locale(x0),
      oE: x0 => x0.offsetY,
      oF: x0 => ({runApp: x0}),
      oG: (ms, c) =>
      setInterval(() => dartInstance.exports.$invokeCallback(c), ms),
      oH: (x0,x1) => { x0.value = x1 },
      oI: x0 => x0.groups,
      oJ: (x0,x1) => x0.dart_sqlite3_free(x1),
      oK: x0 => x0.getSize(),
      oL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      oM: (x0,x1) => new SharedWorker(x0,x1),
      oN: (x0,x1) => x0.decode(x1),
      oO: x0 => x0.source,
      oP: (x0,x1) => x0.transferFromImageBitmap(x1),
      oQ: (x0,x1) => { x0.onplay = x1 },
      oR: x0 => x0.attachStreamToVideo,
      oS: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      oT: (x0,x1,x2) => x0.toBlob(x1,x2),
      p: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      pB: Function.prototype.call.bind(DataView.prototype.setUint32),
      pC: x0 => x0.vendor,
      pD: x0 => x0.region,
      pE: x0 => x0.offsetX,
      pF: Function.prototype.call.bind(DataView.prototype.getBigInt64),
      pG: () => Date.now(),
      pH: x0 => x0.value,
      pI: (o, offsetInBytes, lengthInBytes) => {
        var dst = new ArrayBuffer(lengthInBytes);
        new Uint8Array(dst).set(new Uint8Array(o, offsetInBytes, lengthInBytes));
        return new DataView(dst);
      },
      pJ: (x0,x1,x2,x3,x4,x5,x6) => x0.sqlite3_prepare_v3(x1,x2,x3,x4,x5,x6),
      pK: (x0,x1) => x0.truncate(x1),
      pL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      pM: x0 => x0.start(),
      pN: x0 => x0.image,
      pO: x0 => x0.origin,
      pP: x0 => x0.rasterEndMilliseconds,
      pQ: (x0,x1) => { x0.controls = x1 },
      pR: () => new Map(),
      pS: (x0,x1,x2,x3) => x0.toBlob(x1,x2,x3),
      pT: x0 => x0.srcObject,
      q: b => !!b,
      qB: Function.prototype.call.bind(DataView.prototype.setInt16),
      qC: (x0,x1) => x0.createTextNode(x1),
      qD: x0 => x0.script,
      qE: (o, p, r) => o.replace(p, () => r),
      qF: Function.prototype.call.bind(DataView.prototype.setBigInt64),
      qG: () => new MessageChannel(),
      qH: x0 => x0.selectionDirection,
      qI: (a, s, e) => a.slice(s, e),
      qJ: (x0,x1,x2,x3,x4,x5) => x0.sqlite3_exec(x1,x2,x3,x4,x5),
      qK: x0 => ({at: x0}),
      qL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      qM: x0 => x0.port,
      qN: x0 => x0.naturalHeight,
      qO: x0 => x0.origin,
      qP: x0 => x0.rasterStartMilliseconds,
      qQ: (x0,x1) => { x0.muted = x1 },
      qR: (x0,x1,x2) => x0.set(x1,x2),
      qS: x0 => x0.size,
      qT: x0 => ({torch: x0}),
      r: () => globalThis.document,
      rB: Function.prototype.call.bind(DataView.prototype.setUint16),
      rC: (x0,x1) => { x0.id = x1 },
      rD: x0 => x0.language,
      rE: (o, p, r) => o.replaceAll(p, () => r),
      rF: (o, start, length) => new BigInt64Array(o.buffer, o.byteOffset + start, length),
      rG: x0 => new BroadcastChannel(x0),
      rH: x0 => x0.selectionStart,
      rI: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      rJ: (x0,x1) => x0.sqlite3_close_v2(x1),
      rK: x0 => x0.flush(),
      rL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      rM: x0 => x0.baseURI,
      rN: x0 => x0.naturalWidth,
      rO: x0 => globalThis.URL.createObjectURL(x0),
      rP: x0 => x0.imageBitmaps,
      rQ: (x0,x1) => { x0.playsInline = x1 },
      rR: (x0,x1) => x0.querySelector(x1),
      rS: (x0,x1,x2,x3,x4,x5) => x0.drawImage(x1,x2,x3,x4,x5),
      rT: (x0,x1) => x0.applyConstraints(x1),
      s: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      sB: Function.prototype.call.bind(DataView.prototype.setUint8),
      sC: (x0,x1) => { x0.nonce = x1 },
      sD: x0 => x0.languages,
      sE: x0 => x0.deltaMode,
      sF: o => o.byteLength,
      sG: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      sH: x0 => x0.selectionEnd,
      sI: (x0,x1) => x0.postMessage(x1),
      sJ: (x0,x1,x2) => x0.sqlite3_column_name(x1,x2),
      sK: (x0,x1) => x0.write(x1),
      sL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      sM: () => globalThis.document,
      sN: (x0,x1) => x0.createElement(x1),
      sO: x0 => ({type: x0}),
      sP: x0 => x0.canvasKitMaximumSurfaces,
      sQ: (x0,x1) => { x0.pointerEvents = x1 },
      sR: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      sS: (x0,x1) => x0.getContext(x1),
      sT: x0 => x0.torch,
      t: (x0,x1) => x0.focus(x1),
      tB: Function.prototype.call.bind(DataView.prototype.setInt8),
      tC: x0 => x0.nonce,
      tD: (x0,x1) => x0.observe(x1),
      tE: x0 => x0.deltaY,
      tF: () => typeof dartUseDateNowForTicks !== "undefined",
      tG: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      tH: x0 => x0.value,
      tI: x0 => x0.close(),
      tJ: (x0,x1,x2) => x0.sqlite3_column_blob(x1,x2),
      tK: (x0,x1,x2) => x0.write(x1,x2),
      tL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      tM: x0 => new WeakRef(x0),
      tN: (x0,x1) => { x0.pointerEvents = x1 },
      tO: (x0,x1) => new Blob(x0,x1),
      tP: x0 => x0.nextSibling,
      tQ: (x0,x1) => { x0.transformOrigin = x1 },
      tR: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      tS: x0 => x0.height,
      tT: x0 => x0.load(),
      u: () => ({}),
      uB: Function.prototype.call.bind(DataView.prototype.getInt8),
      uC: () => globalThis.window.flutterConfiguration,
      uD: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      uE: x0 => x0.deltaX,
      uF: () => Date.now(),
      uG: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uH: x0 => x0.selectionDirection,
      uI: (x0,x1) => ({i: x0,p: x1}),
      uJ: (x0,x1,x2) => x0.sqlite3_column_bytes(x1,x2),
      uK: x0 => x0.createSyncAccessHandle(),
      uL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3,x4) { return wasmFunction(f,arguments.length,x0,x1,x2,x3,x4) }),
      uM: x0 => x0.deref(),
      uN: (x0,x1) => { x0.height = x1 },
      uO: x0 => x0.tee(),
      uP: (x0,x1) => x0.debug(x1),
      uQ: (x0,x1) => { x0.objectFit = x1 },
      uR: (x0,x1) => { x0.onerror = x1 },
      uS: x0 => x0.width,
      uT: x0 => x0.message,
      v: (o, p, v) => o[p] = v,
      vB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int8Array) return 1;
        return 2;
      },
      vC: (x0,x1) => x0.attachShadow(x1),
      vD: x0 => new ResizeObserver(x0),
      vE: x0 => x0.wheelDeltaY,
      vF: () => 1000 * performance.now(),
      vG: x0 => globalThis.Array.isArray(x0),
      vH: x0 => x0.selectionStart,
      vI: () => new Array(),
      vJ: (x0,x1,x2) => x0.sqlite3_column_text(x1,x2),
      vK: x0 => ({create: x0}),
      vL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      vM: () => globalThis.WeakRef,
      vN: (x0,x1) => { x0.width = x1 },
      vO: x0 => x0.getReader(),
      vP: x0 => x0.hostElement,
      vQ: (x0,x1) => { x0.width = x1 },
      vR: (x0,x1) => x0.removeChild(x1),
      vS: x0 => x0.remove(),
      vT: x0 => x0.code,
      w: () => [],
      wB: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      wC: (x0,x1) => x0.createElement(x1),
      wD: (x0,x1) => x0.getPropertyValue(x1),
      wE: x0 => x0.wheelDeltaX,
      wF: (x0,x1) => x0.requestAnimationFrame(x1),
      wG: x0 => x0.table,
      wH: x0 => x0.selectionEnd,
      wI: (x0,x1) => ({c: x0,r: x1}),
      wJ: (x0,x1,x2) => x0.sqlite3_column_double(x1,x2),
      wK: (x0,x1,x2) => x0.getFileHandle(x1,x2),
      wL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      wM: (a, i) => a.splice(i, 1),
      wN: x0 => x0.style,
      wO: x0 => x0.length,
      wP: x0 => x0.location,
      wQ: (x0,x1) => { x0.height = x1 },
      wR: (x0,x1) => { x0.onload = x1 },
      wS: (x0,x1) => { x0.src = x1 },
      wT: x0 => x0.error,
      x: (a, i) => a.push(i),
      xB: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      xC: x0 => x0.scale,
      xD: x0 => globalThis.parseFloat(x0),
      xE: x0 => x0.bottom,
      xF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      xG: x0 => x0.kind,
      xH: (x0,x1) => { x0.name = x1 },
      xI: (x0,x1) => { x0.onmessage = x1 },
      xJ: x0 => globalThis.Number(x0),
      xK: x0 => ({create: x0}),
      xL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      xM: a => a.pop(),
      xN: (x0,x1) => { x0.src = x1 },
      xO: x0 => x0.value,
      xP: (x0,x1) => x0.getModifierState(x1),
      xQ: x0 => x0.getSupportedConstraints(),
      xR: (x0,x1) => { x0.crossOrigin = x1 },
      xS: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      xT: (x0,x1,x2) => x0.setProperty(x1,x2),
      y: x0 => new Int8Array(x0),
      yB: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      yC: x0 => x0.visualViewport,
      yD: (x0,x1) => x0.getComputedStyle(x1),
      yE: x0 => x0.right,
      yF: x0 => x0.now(),
      yG: x0 => x0.data,
      yH: (x0,x1) => { x0.placeholder = x1 },
      yI: (o, a) => o == a,
      yJ: x0 => globalThis.Number.isSafeInteger(x0),
      yK: (x0,x1,x2) => x0.getDirectoryHandle(x1,x2),
      yL: (x0,x1) => x0.getBigInt64(x1),
      yM: (x0,x1,x2) => x0.insertBefore(x1,x2),
      yN: () => globalThis.document,
      yO: x0 => x0.done,
      yP: x0 => x0.metaKey,
      yQ: x0 => ({ideal: x0}),
      yR: (x0,x1) => { x0.lang = x1 },
      yS: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      yT: (x0,x1) => { x0.autoplay = x1 },
      z: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      zB: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      zC: x0 => x0.devicePixelRatio,
      zD: x0 => x0.documentElement,
      zE: x0 => x0.clientY,
      zF: x0 => x0.performance,
      zG: x0 => x0.close(),
      zH: (x0,x1) => { x0.autocomplete = x1 },
      zI: (o, t) => typeof o === t,
      zJ: (o, a) => o % a,
      zK: (x0,x1) => new URL(x0,x1),
      zL: (x0,x1) => x0.getInt32(x1),
      zM: x0 => x0.id,
      zN: x0 => x0.src,
      zO: x0 => x0.read(),
      zP: x0 => x0.altKey,
      zQ: (x0,x1,x2) => ({width: x0,height: x1,deviceId: x2}),
      zR: (x0,x1) => { x0.defer = x1 },
      zS: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      zT: x0 => globalThis.MediaRecorder.isTypeSupported(x0),

    };

    const baseImports = {
      _: dart2wasm,
      Math: Math,
      Date: Date,
      Object: Object,
      Array: Array,
      Reflect: Reflect,
      WebAssembly: {
        JSTag: WebAssembly.JSTag,
      },
      "": new Proxy({}, { get(_, prop) { return prop; } }),

    };

    

    dartInstance = await WebAssembly.instantiate(this.module, {
      ...baseImports,
      ...additionalImports,
      
    });

    return new InstantiatedApp(this, dartInstance);
  }
}

class InstantiatedApp {
  constructor(compiledApp, instantiatedModule) {
    this.compiledApp = compiledApp;
    this.instantiatedModule = instantiatedModule;
  }

  // Call the main function with the given arguments.
  invokeMain(...args) {
    this.instantiatedModule.exports.$invokeMain(args);
  }
}
