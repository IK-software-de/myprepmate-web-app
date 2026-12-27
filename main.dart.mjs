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
            AB: () => globalThis.Math,
      AC: Function.prototype.call.bind(DataView.prototype.setInt32),
      AD: x0 => x0.visualViewport,
      AE: (x0,x1) => x0.getComputedStyle(x1),
      AF: x0 => x0.right,
      AG: x0 => new Uint8Array(x0),
      AH: (x0,x1) => x0.postMessage(x1),
      AI: (x0,x1) => { x0.type = x1 },
      AJ: x0 => x0.r,
      AK: (o, a) => o / a,
      AL: x0 => x0.pathname,
      AM: (x0,x1) => x0.read(x1),
      AN: x0 => x0.offsetHeight,
      AO: x0 => x0.naturalHeight,
      AP: (x0,x1) => x0.matchMedia(x1),
      AQ: x0 => x0.value,
      AR: (x0,x1) => x0.key(x1),
      AS: x0 => x0.rawBytes,
      AT: x0 => ({willReadFrequently: x0}),
      AU: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      B: s => printToConsole(s),
      BB: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      BC: Function.prototype.call.bind(DataView.prototype.setUint32),
      BD: x0 => x0.devicePixelRatio,
      BE: x0 => x0.documentElement,
      BF: x0 => x0.clientY,
      BG: (x0,x1,x2) => x0.slice(x1,x2),
      BH: (x0,x1) => ({kind: x0,table: x1}),
      BI: (x0,x1) => { x0.name = x1 },
      BJ: x0 => x0.c,
      BK: (x0,x1,x2) => x0.sqlite3_column_int64(x1,x2),
      BL: x0 => x0.getDirectory(),
      BM: (x0,x1,x2) => x0.read(x1,x2),
      BN: x0 => x0.offsetWidth,
      BO: x0 => x0.naturalWidth,
      BP: x0 => x0.platform,
      BQ: x0 => x0.done,
      BR: x0 => x0.length,
      BS: x0 => x0.y,
      BT: (x0,x1,x2) => x0.getContext(x1,x2),
      BU: x0 => { globalThis.onGoogleLibraryLoad = x0 },
      C: Function.prototype.call.bind(Number.prototype.toString),
      CB: b => !!b,
      CC: Function.prototype.call.bind(DataView.prototype.setInt16),
      CD: x0 => x0.height,
      CE: x0 => x0.computedStyleMap(),
      CF: x0 => x0.clientX,
      CG: (x0,x1) => x0.decode(x1),
      CH: () => new AbortController(),
      CI: (x0,x1) => { x0.placeholder = x1 },
      CJ: x0 => x0.p,
      CK: (x0,x1,x2) => x0.sqlite3_column_type(x1,x2),
      CL: x0 => x0.storage,
      CM: () => globalThis.WebAssembly,
      CN: x0 => x0.stopPropagation(),
      CO: x0 => x0.displayWidth,
      CP: x0 => x0.userAgent,
      CQ: x0 => x0.cancel(),
      CR: x0 => x0.document,
      CS: x0 => x0.x,
      CT: () => new BarcodeDetector(),
      CU: () => globalThis.removeSplashFromWeb(),
      D: Function.prototype.call.bind(BigInt.prototype.toString),
      DB: () => globalThis.document,
      DC: Function.prototype.call.bind(DataView.prototype.setUint16),
      DD: x0 => x0.width,
      DE: (x0,x1) => x0.get(x1),
      DF: x0 => x0.changedTouches,
      DG: (x0,x1) => x0.adoptText(x1),
      DH: () => ({}),
      DI: (x0,x1) => { x0.scrollTop = x1 },
      DJ: x0 => x0.i,
      DK: (x0,x1) => x0.sqlite3_column_count(x1),
      DL: () => globalThis.navigator,
      DM: x0 => x0.href,
      DN: x0 => x0.disabled,
      DO: x0 => x0.width,
      DP: x0 => x0.matches,
      DQ: x0 => x0.body,
      DR: x0 => x0.getTracks(),
      DS: x0 => x0.resultPoints,
      DT: x0 => ({formats: x0}),
      DU: x0 => x0.label,
      E: (exn) => {
        let stackString = exn.toString();
        let frames = stackString.split('\n');
        let drop = 4;
        if (frames[0].startsWith('Error')) {
            drop += 1;
        }
        return frames.slice(drop).join('\n');
      },
      EB: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      EC: Function.prototype.call.bind(DataView.prototype.setUint8),
      ED: x0 => x0.screen,
      EE: (o, p) => p in o,
      EF: x0 => x0.key,
      EG: x0 => x0.first(),
      EH: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      EI: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      EJ: x0 => x0.port1,
      EK: (x0,x1) => x0.sqlite3_last_insert_rowid(x1),
      EL: (x0,x1) => globalThis.fetch(x0,x1),
      EM: (x0,x1) => x0.openCursor(x1),
      EN: (x0,x1) => { x0.min = x1 },
      EO: Function.prototype.call.bind(DataView.prototype.getBigUint64),
      EP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      EQ: x0 => x0.headers,
      ER: x0 => x0.stop(),
      ES: x0 => x0.message,
      ET: x0 => new BarcodeDetector(x0),
      EU: (o) => Array.isArray(o) || o instanceof Array,
      F: () => new Error().stack,
      FB: (x0,x1) => x0.focus(x1),
      FC: Function.prototype.call.bind(DataView.prototype.setInt8),
      FD: o => {
        if (o === null || o === undefined) return 0;
        if (typeof(o) === 'string') return 1;
        return 2;
      },
      FE: (x0,x1) => { x0.textContent = x1 },
      FF: x0 => x0.identifier,
      FG: x0 => x0.next(),
      FH: (x0,x1,x2,x3) => x0.request(x1,x2,x3),
      FI: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      FJ: (x0,x1) => x0.sqlite3_changes(x1),
      FK: (x0,x1,x2,x3,x4,x5,x6) => x0.dart_sqlite3_create_function_v2(x1,x2,x3,x4,x5,x6),
      FL: (x0,x1) => x0.sqlite3session_delete(x1),
      FM: x0 => x0.arrayBuffer(),
      FN: (x0,x1) => { x0.max = x1 },
      FO: x0 => x0.close(),
      FP: (x0,x1) => x0.removeItem(x1),
      FQ: x0 => x0.signal,
      FR: (x0,x1) => { x0.transform = x1 },
      FS: x0 => x0.videoElement,
      FT: (x0,x1) => x0.detect(x1),
      FU: x0 => x0.facingMode,
      G: s => JSON.stringify(s),
      GB: () => ({}),
      GC: Function.prototype.call.bind(DataView.prototype.getInt8),
      GD: x0 => x0.tabIndex,
      GE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      GF: x0 => x0.touches,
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
      GO: (x0,x1,x2,x3,x4,x5) => x0.createImageBitmap(x1,x2,x3,x4,x5),
      GP: (x0,x1,x2) => x0.setItem(x1,x2),
      GQ: x0 => x0.baseURI,
      GR: x0 => x0.getVideoTracks(),
      GS: x0 => x0.decodeContinuously,
      GT: x0 => x0.rawValue,
      GU: (x0,x1) => ({video: x0,audio: x1}),
      H: Function.prototype.call.bind(Number.prototype.toString),
      HB: (o, p, v) => o[p] = v,
      HC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int8Array) return 1;
        return 2;
      },
      HD: (x0,x1) => x0.contains(x1),
      HE: x0 => x0.matches,
      HF: x0 => x0.pressure,
      HG: (x0,x1) => new Intl.v8BreakIterator(x0,x1),
      HH: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      HI: x0 => x0.keyCode,
      HJ: x0 => x0.close(),
      HK: (x0,x1,x2) => x0.sqlite3_result_subtype(x1,x2),
      HL: (x0,x1) => x0.unregister(x1),
      HM: x0 => x0.value,
      HN: (x0,x1) => { x0.scrollLeft = x1 },
      HO: (x0,x1,x2) => x0.createImageBitmap(x1,x2),
      HP: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      HQ: x0 => x0.canvasKitMaximumSurfaces,
      HR: x0 => x0.getSettings(),
      HS: (x0,x1) => new ZXing.BrowserMultiFormatReader(x0,x1),
      HT: x0 => x0.format,
      HU: (x0,x1,x2) => x0.translate(x1,x2),
      I: Function.prototype.call.bind(String.prototype.indexOf),
      IB: () => [],
      IC: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      ID: x0 => x0.activeElement,
      IE: (x0,x1) => x0.matchMedia(x1),
      IF: x0 => x0.tiltY,
      IG: x0 => x0.v8BreakIterator,
      IH: (o, p, v) => o[p] = v,
      II: (x0,x1) => x0.scrollIntoView(x1),
      IJ: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      IK: (x0,x1,x2,x3,x4) => x0.sqlite3_result_blob64(x1,x2,x3,x4),
      IL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      IM: x0 => x0.key,
      IN: (x0,x1) => { x0.spellcheck = x1 },
      IO: (x0,x1) => x0.createImageBitmap(x1),
      IP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      IQ: x0 => x0.nextSibling,
      IR: x0 => x0.facingMode,
      IS: (x0,x1) => ({width: x0,height: x1}),
      IT: x0 => x0.y,
      IU: (x0,x1,x2) => x0.scale(x1,x2),
      J: (s, p, i) => s.lastIndexOf(p, i),
      JB: (a, i) => a.push(i),
      JC: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      JD: x0 => x0.parentNode,
      JE: x0 => x0.matches,
      JF: x0 => x0.tiltX,
      JG: () => globalThis.Intl,
      JH: (o,s,v) => o[s] = v,
      JI: x0 => x0.multiViewEnabled,
      JJ: x0 => x0.commit(),
      JK: (x0,x1,x2,x3,x4) => x0.sqlite3_result_text(x1,x2,x3,x4),
      JL: x0 => new FinalizationRegistry(x0),
      JM: x0 => x0.continue(),
      JN: (x0,x1) => { x0.disabled = x1 },
      JO: x0 => new Blob(x0),
      JP: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      JQ: (x0,x1) => x0.debug(x1),
      JR: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      JS: (x0,x1,x2) => ({width: x0,height: x1,facingMode: x2}),
      JT: x0 => x0.x,
      JU: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      K: o => o,
      KB: x0 => new Int8Array(x0),
      KC: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      KD: x0 => x0.tagName,
      KE: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      KF: x0 => x0.pointerType,
      KG: (x0,x1) => x0.segment(x1),
      KH: () => Symbol("jsBoxedDartObjectProperty"),
      KI: (x0,x1) => x0.replaceWith(x1),
      KJ: x0 => x0.abort(),
      KK: (x0,x1,x2) => x0.sqlite3_result_double(x1,x2),
      KL: () => globalThis.FinalizationRegistry,
      KM: x0 => x0.error,
      KN: (x0,x1) => x0.getItem(x1),
      KO: x0 => x0.close(),
      KP: x0 => x0.close(),
      KQ: x0 => x0.hostElement,
      KR: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      KS: x0 => x0.facingMode,
      KT: x0 => x0.cornerPoints,
      KU: (x0,x1,x2) => x0.toBlob(x1,x2),
      L: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'number') return 1;
        return 2;
      },
      LB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      LC: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      LD: x0 => x0.target,
      LE: f => f.dartFunction,
      LF: x0 => x0.pointerId,
      LG: x0 => x0.index,
      LH: (x0,x1) => x0.call(x1),
      LI: (x0,x1) => { x0.className = x1 },
      LJ: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      LK: (x0,x1,x2) => x0.sqlite3_result_int64(x1,x2),
      LL: x0 => x0.exports,
      LM: x0 => x0.result,
      LN: x0 => x0.sessionStorage,
      LO: (x0,x1,x2,x3,x4) => ({type: x0,data: x1,premultiplyAlpha: x2,colorSpaceConversion: x3,preferAnimation: x4}),
      LP: x0 => x0.closed,
      LQ: x0 => x0.location,
      LR: (x0,x1) => x0.append(x1),
      LS: x0 => x0.height,
      LT: x0 => globalThis.URL.revokeObjectURL(x0),
      LU: x0 => x0.srcObject,
      M: x0 => x0.index,
      MB: x0 => new Uint8Array(x0),
      MC: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      MD: x0 => x0.clientY,
      ME: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      MF: x0 => x0.getCoalescedEvents(),
      MG: x0 => x0.next(),
      MH: x0 => x0.abort(),
      MI: (x0,x1) => { x0.tabIndex = x1 },
      MJ: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      MK: (x0,x1) => x0.sqlite3_result_null(x1),
      ML: x0 => x0.call(),
      MM: (x0,x1) => globalThis.IDBKeyRange.bound(x0,x1),
      MN: () => globalThis.window,
      MO: x0 => new window.ImageDecoder(x0),
      MP: (x0,x1) => { x0.href = x1 },
      MQ: (x0,x1) => x0.getModifierState(x1),
      MR: (x0,x1) => { x0.onpause = x1 },
      MS: x0 => x0.width,
      MT: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      MU: x0 => ({torch: x0}),
      N: o => String(o),
      NB: x0 => new Uint8ClampedArray(x0),
      NC: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      ND: x0 => x0.clientX,
      NE: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      NF: s => s.trimLeft(),
      NG: x0 => x0.value,
      NH: x0 => x0.locks,
      NI: (x0,x1) => { x0.action = x1 },
      NJ: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      NK: (x0,x1) => x0.sqlite3_value_blob(x1),
      NL: x0 => x0.instance,
      NM: x0 => x0.length,
      NN: () => new FileReader(),
      NO: x0 => x0.name,
      NP: x0 => x0.location,
      NQ: x0 => x0.metaKey,
      NR: (x0,x1) => { x0.onplay = x1 },
      NS: x0 => x0.attachStreamToVideo,
      NT: (x0,x1,x2,x3) => x0.toBlob(x1,x2,x3),
      NU: (x0,x1) => x0.applyConstraints(x1),
      O: o => o === undefined,
      OB: x0 => new Int16Array(x0),
      OC: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      OD: (x0,x1,x2) => x0.addEventListener(x1,x2),
      OE: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      OF: s => s.toUpperCase(),
      OG: x0 => x0.done,
      OH: () => globalThis.navigator,
      OI: (x0,x1) => { x0.method = x1 },
      OJ: (x0,x1) => { x0.onerror = x1 },
      OK: (x0,x1) => x0.sqlite3_value_bytes(x1),
      OL: (x0,x1,x2) => x0.instantiateStreaming(x1,x2),
      OM: (x0,x1) => x0.get(x1),
      ON: (x0,x1) => x0.readAsArrayBuffer(x1),
      OO: x0 => x0.repetitionCount,
      OP: x0 => x0.source,
      OQ: x0 => x0.altKey,
      OR: (x0,x1) => { x0.controls = x1 },
      OS: () => new Map(),
      OT: x0 => x0.size,
      OU: x0 => x0.torch,
      P: (x0,x1) => x0.exec(x1),
      PB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI16ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      PC: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      PD: (x0,x1,x2) => x0.setAttribute(x1,x2),
      PE: (o, i) => o[i],
      PF: x0 => x0.pop(),
      PG: (o, m, a) => o[m].apply(o, a),
      PH: x0 => new Worker(x0),
      PI: (x0,x1) => { x0.noValidate = x1 },
      PJ: x0 => new DOMException(x0),
      PK: (x0,x1) => x0.sqlite3_value_text(x1),
      PL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      PM: (x0,x1) => x0.index(x1),
      PN: x0 => x0.result,
      PO: x0 => x0.frameCount,
      PP: x0 => x0.origin,
      PQ: x0 => x0.ctrlKey,
      PR: (x0,x1) => { x0.muted = x1 },
      PS: (x0,x1,x2) => x0.set(x1,x2),
      PT: (x0,x1,x2,x3,x4,x5) => x0.drawImage(x1,x2,x3,x4,x5),
      PU: x0 => x0.load(),
      Q: (x0,x1) => { x0.lastIndex = x1 },
      QB: x0 => new Uint16Array(x0),
      QC: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      QD: (x0,x1) => x0.closest(x1),
      QE: o => o.length,
      QF: x0 => x0.flags,
      QG: x0 => x0.iterator,
      QH: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      QI: x0 => x0.click(),
      QJ: x0 => x0.error,
      QK: (x0,x1) => x0.sqlite3_value_double(x1),
      QL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      QM: x0 => x0.openKeyCursor(),
      QN: () => new XMLHttpRequest(),
      QO: x0 => x0.selectedTrack,
      QP: x0 => x0.origin,
      QQ: x0 => x0.isComposing,
      QR: (x0,x1) => { x0.playsInline = x1 },
      QS: (x0,x1) => x0.querySelector(x1),
      QT: (x0,x1) => x0.getContext(x1),
      QU: x0 => x0.message,
      R: o => o,
      RB: x0 => new Int32Array(x0),
      RC: (x0,x1) => x0.querySelector(x1),
      RD: (ms, c) =>
      setTimeout(() => dartInstance.exports.$invokeCallback(c),ms),
      RE: o => {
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
      RF: (a, s) => a.join(s),
      RG: () => globalThis.Symbol,
      RH: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      RI: (x0,x1) => x0.getElementsByClassName(x1),
      RJ: (x0,x1) => { x0.onabort = x1 },
      RK: (x0,x1) => x0.sqlite3_value_int64(x1),
      RL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3,x4) { return wasmFunction(f,arguments.length,x0,x1,x2,x3,x4) }),
      RM: x0 => x0.primaryKey,
      RN: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      RO: x0 => x0.completed,
      RP: x0 => x0.tee(),
      RQ: x0 => x0.code,
      RR: (x0,x1) => { x0.pointerEvents = x1 },
      RS: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      RT: x0 => x0.height,
      RU: x0 => x0.code,
      S: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      SB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      SC: (x0,x1) => x0.item(x1),
      SD: (handle) => clearTimeout(handle),
      SE: x0 => x0.language,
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
      SN: x0 => x0.send(),
      SO: x0 => x0.ready,
      SP: x0 => x0.getReader(),
      SQ: x0 => x0.repeat,
      SR: (x0,x1) => { x0.transformOrigin = x1 },
      SS: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      ST: x0 => x0.width,
      SU: x0 => x0.error,
      T: o => o instanceof RegExp,
      TB: x0 => new Uint32Array(x0),
      TC: x0 => x0.length,
      TD: x0 => x0.maxTouchPoints,
      TE: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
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
      TN: x0 => x0.type,
      TO: x0 => x0.tracks,
      TP: x0 => x0.length,
      TQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      TR: (x0,x1) => { x0.objectFit = x1 },
      TS: (x0,x1) => { x0.onerror = x1 },
      TT: (x0,x1) => { x0.src = x1 },
      TU: (x0,x1,x2) => x0.setProperty(x1,x2),
      U: (string, times) => string.repeat(times),
      UB: x0 => new Float32Array(x0),
      UC: (x0,x1) => x0.querySelectorAll(x1),
      UD: x0 => x0.platform,
      UE: () => globalThis.window.FinalizationRegistry,
      UF: s => s.trimRight(),
      UG: x0 => x0.buffer,
      UH: x0 => x0.terminate(),
      UI: (x0,x1) => x0.dispatchEvent(x1),
      UJ: (x0,x1) => x0.sqlite3_get_autocommit(x1),
      UK: (x0,x1,x2,x3,x4) => x0.sqlite3_open_v2(x1,x2,x3,x4),
      UL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      UM: (x0,x1) => { x0.onupgradeneeded = x1 },
      UN: x0 => x0.response,
      UO: () => globalThis.window.ImageDecoder,
      UP: x0 => x0.value,
      UQ: x0 => globalThis.Wakelock.toggle(x0),
      UR: (x0,x1) => { x0.width = x1 },
      US: (x0,x1) => x0.removeChild(x1),
      UT: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      UU: (x0,x1) => { x0.autoplay = x1 },
      V: o => o,
      VB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      VC: (x0,x1) => x0.getAttribute(x1),
      VD: s => new Date(s * 1000).getTimezoneOffset() * 60,
      VE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      VF: x0 => x0.blur(),
      VG: x0 => x0.wasmMemory,
      VH: (x0,x1) => { x0.onmessage = x1 },
      VI: (x0,x1) => x0.createEvent(x1),
      VJ: (x0,x1) => x0.sqlite3_finalize(x1),
      VK: x0 => x0.sqlite3_initialize(),
      VL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      VM: x0 => ({autoIncrement: x0}),
      VN: (x0,x1) => { x0.responseType = x1 },
      VO: x0 => x0.close(),
      VP: x0 => x0.done,
      VQ: (x0,x1) => x0.appendChild(x1),
      VR: (x0,x1) => { x0.height = x1 },
      VS: (x0,x1) => { x0.onload = x1 },
      VT: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      VU: x0 => globalThis.MediaRecorder.isTypeSupported(x0),
      W: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'boolean') return 1;
        return 2;
      },
      WB: x0 => new Float64Array(x0),
      WC: x0 => x0.remove(),
      WD: Date.now,
      WE: x0 => new window.FinalizationRegistry(x0),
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
      WN: x0 => x0.vendor,
      WO: (x0,x1) => { x0.src = x1 },
      WP: x0 => x0.read(),
      WQ: x0 => x0.id,
      WR: x0 => x0.getSupportedConstraints(),
      WS: (x0,x1) => { x0.crossOrigin = x1 },
      WT: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      WU: x0 => new Event(x0),
      X: x0 => x0.dotAll,
      XB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF64ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      XC: (x0,x1) => x0.appendChild(x1),
      XD: (x0,x1) => x0.contains(x1),
      XE: (x0,x1) => x0.unregister(x1),
      XF: (x0,x1) => x0.prepend(x1),
      XG: () => new TextDecoder(),
      XH: o => Object.keys(o),
      XI: x0 => x0.readText(),
      XJ: x0 => x0.buffer,
      XK: (x0,x1,x2) => globalThis.Atomics.wait(x0,x1,x2),
      XL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      XM: x0 => ({unique: x0}),
      XN: x0 => x0.navigator,
      XO: x0 => x0.duration,
      XP: x0 => x0.cancel(),
      XQ: (x0,x1) => x0.createElement(x1),
      XR: x0 => ({ideal: x0}),
      XS: (x0,x1) => { x0.lang = x1 },
      XT: (x0,x1) => { x0.oncancel = x1 },
      XU: x0 => x0.type,
      Y: x0 => x0.unicode,
      YB: x0 => new ArrayBuffer(x0),
      YC: (x0,x1) => x0.append(x1),
      YD: (decoder, codeUnits) => decoder.decode(codeUnits),
      YE: x0 => x0.preventDefault(),
      YF: x0 => x0.parentElement,
      YG: (map, o, v) => map.set(o, v),
      YH: (x0,x1,x2,x3) => x0.pushState(x1,x2,x3),
      YI: x0 => x0.clipboard,
      YJ: (x0,x1) => x0.sqlite3_errstr(x1),
      YK: (x0,x1) => globalThis.Atomics.load(x0,x1),
      YL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      YM: (x0,x1,x2,x3) => x0.createIndex(x1,x2,x3),
      YN: x0 => globalThis.URL.createObjectURL(x0),
      YO: (x0,x1) => ({frameIndex: x0,completeFramesOnly: x1}),
      YP: x0 => x0.body,
      YQ: (x0,x1) => { x0.id = x1 },
      YR: (x0,x1,x2) => ({width: x0,height: x1,deviceId: x2}),
      YS: (x0,x1) => { x0.defer = x1 },
      YT: (x0,x1) => { x0.onchange = x1 },
      YU: x0 => x0.orientation,
      Z: x0 => x0.ignoreCase,
      ZB: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      ZC: (x0,x1,x2,x3) => x0.setProperty(x1,x2,x3),
      ZD: () => new TextDecoder("utf-8", {fatal: true}),
      ZE: x0 => x0.parent,
      ZF: x0 => x0.innerHeight,
      ZG: (map, o) => map.get(o),
      ZH: x0 => x0.history,
      ZI: (x0,x1) => x0.writeText(x1),
      ZJ: (x0,x1) => x0.sqlite3_errmsg(x1),
      ZK: (x0,x1,x2) => globalThis.Atomics.notify(x0,x1,x2),
      ZL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      ZM: (x0,x1) => x0.createObjectStore(x1),
      ZN: x0 => ({type: x0}),
      ZO: (x0,x1) => x0.decode(x1),
      ZP: (x0,x1) => x0.get(x1),
      ZQ: (x0,x1) => { x0.src = x1 },
      ZR: x0 => ({video: x0}),
      ZS: x0 => x0.videoHeight,
      ZT: x0 => x0.type,
      ZU: x0 => x0.screen,
      a: x0 => x0.multiline,
      aB: (x0,x1,x2) => new DataView(x0,x1,x2),
      aC: x0 => x0.style,
      aD: () => new TextDecoder("utf-8", {fatal: false}),
      aE: x0 => x0.timeStamp,
      aF: x0 => x0.innerWidth,
      aG: () => new WeakMap(),
      aH: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      aI: x0 => x0.unlock(),
      aJ: (x0,x1) => x0.sqlite3_error_offset(x1),
      aK: (x0,x1,x2) => globalThis.Atomics.store(x0,x1,x2),
      aL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      aM: x0 => x0.oldVersion,
      aN: (x0,x1) => new Blob(x0,x1),
      aO: x0 => x0.image,
      aP: x0 => x0.headers,
      aQ: (x0,x1) => { x0.async = x1 },
      aR: (x0,x1) => ({width: x0,height: x1}),
      aS: x0 => x0.videoWidth,
      aT: x0 => x0.lastModified,
      aU: x0 => x0.torch,
      b: (exn) => {
        if (exn instanceof Error) {
          return exn.stack;
        } else {
          return null;
        }
      },
      bB: (o, p) => o[p],
      bC: x0 => x0.debugShowSemanticsNodes,
      bD: (a, i, v) => a[i] = v,
      bE: (x0,x1) => x0.hasAttribute(x1),
      bF: x0 => x0.height,
      bG: (d, digits) => d.toFixed(digits),
      bH: x0 => x0.state,
      bI: (x0,x1) => x0.lock(x1),
      bJ: (x0,x1) => x0.sqlite3_extended_errcode(x1),
      bK: (x0,x1,x2) => x0.setInt32(x1,x2),
      bL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      bM: () => globalThis.indexedDB,
      bN: (x0,x1,x2,x3) => x0.putImageData(x1,x2,x3),
      bO: x0 => x0.naturalHeight,
      bP: x0 => x0.localStorage,
      bQ: (x0,x1) => { x0.charset = x1 },
      bR: (x0,x1,x2) => ({width: x0,height: x1,facingMode: x2}),
      bS: x0 => x0.stream,
      bT: x0 => x0.name,
      bU: x0 => x0.extraAssets,
      c: () => globalThis.Promise.resolve(),
      cB: (o) => new DataView(o.buffer, o.byteOffset, o.byteLength),
      cC: (x0,x1) => x0.warn(x1),
      cD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI8ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      cE: x0 => x0.type,
      cF: x0 => x0.width,
      cG: x0 => x0.maxHeight,
      cH: x0 => x0.state,
      cI: x0 => x0.orientation,
      cJ: (x0,x1) => x0.sqlite3_step(x1),
      cK: (x0,x1,x2) => x0.setBigInt64(x1,x2),
      cL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      cM: (x0,x1) => ({name: x0,length: x1}),
      cN: x0 => x0.arrayBuffer(),
      cO: x0 => x0.naturalWidth,
      cP: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      cQ: (x0,x1) => { x0.type = x1 },
      cR: (x0,x1) => x0.getUserMedia(x1),
      cS: x0 => x0.play(),
      cT: (x0,x1) => x0.item(x1),
      cU: x0 => x0.fontManifest,
      d: (x0,x1) => x0.then(x1),
      dB: Function.prototype.call.bind(Object.getOwnPropertyDescriptor(DataView.prototype, 'byteLength').get),
      dC: x0 => x0.console,
      dD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI16ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      dE: (x0,x1) => x0.getModifierState(x1),
      dF: x0 => x0.clientHeight,
      dG: x0 => x0.maxWidth,
      dH: (x0,x1) => x0.go(x1),
      dI: (x0,x1) => x0.querySelector(x1),
      dJ: (x0,x1,x2,x3,x4) => x0.dart_sqlite3_bind_blob(x1,x2,x3,x4),
      dK: (x0,x1,x2) => new DataView(x0,x1,x2),
      dL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      dM: (x0,x1) => x0.update(x1),
      dN: (x0,x1) => x0.transferFromImageBitmap(x1),
      dO: (x0,x1) => x0.createElement(x1),
      dP: x0 => x0.history,
      dQ: (x0,x1) => x0.querySelector(x1),
      dR: x0 => x0.deviceId,
      dS: x0 => x0.paused,
      dT: x0 => x0.length,
      dU: x0 => x0.assetManifest,
      e: (c) =>
      queueMicrotask(() => dartInstance.exports.$invokeCallback(c)),
      eB: o => o.byteOffset,
      eC: () => globalThis.window,
      eD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      eE: x0 => x0.buttons,
      eF: x0 => x0.clientWidth,
      eG: x0 => x0.minHeight,
      eH: x0 => x0.hash,
      eI: (x0,x1) => { x0.title = x1 },
      eJ: (x0,x1) => x0.dart_sqlite3_malloc(x1),
      eK: () => globalThis.Uint8Array,
      eL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      eM: x0 => x0.name,
      eN: x0 => x0.rasterEndMilliseconds,
      eO: (x0,x1) => { x0.pointerEvents = x1 },
      eP: x0 => x0.href,
      eQ: x0 => x0.head,
      eR: x0 => x0.getCapabilities(),
      eS: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      eT: x0 => x0.files,
      eU: x0 => x0.buildConfig,
      f: (x0,x1) => x0.didCreateEngineInitializer(x1),
      fB: o => o.buffer,
      fC: (o, c) => o instanceof c,
      fD: (s) => +s,
      fE: x0 => x0.ctrlKey,
      fF: x0 => x0.isConnected,
      fG: x0 => x0.minWidth,
      fH: x0 => x0.location,
      fI: (x0,x1) => x0.vibrate(x1),
      fJ: (x0,x1,x2,x3,x4) => x0.dart_sqlite3_bind_text(x1,x2,x3,x4),
      fK: x0 => x0.communicationBuffer,
      fL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      fM: x0 => globalThis.IDBKeyRange.only(x0),
      fN: x0 => x0.rasterStartMilliseconds,
      fO: (x0,x1) => { x0.height = x1 },
      fP: (x0,x1) => new WebSocket(x0,x1),
      fQ: () => globalThis.Wakelock.enabled(),
      fR: () => ({}),
      fS: (x0,x1,x2,x3,x4) => x0.getImageData(x1,x2,x3,x4),
      fT: x0 => x0.target,
      fU: x0 => x0.assetBase,
      g: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      gB: Function.prototype.call.bind(DataView.prototype.getUint8),
      gC: (x0,x1) => x0[x1],
      gD: s => {
        if (!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(s)) {
          return NaN;
        }
        return parseFloat(s);
      },
      gE: x0 => x0.getBoundingClientRect(),
      gF: x0 => x0.head,
      gG: x0 => x0.debugSkipFontRetryDelay,
      gH: x0 => x0.search,
      gI: x0 => x0.content,
      gJ: (x0,x1,x2,x3) => x0.sqlite3_bind_double(x1,x2,x3),
      gK: () => globalThis.Int32Array,
      gL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      gM: (x0,x1,x2) => x0.put(x1,x2),
      gN: x0 => x0.imageBitmaps,
      gO: (x0,x1) => { x0.width = x1 },
      gP: x0 => x0.reason,
      gQ: (x0,x1) => x0.canShare(x1),
      gR: (x0,x1) => x0.applyConstraints(x1),
      gS: (x0,x1,x2) => x0.readBarcodes(x1,x2),
      gT: (x0,x1) => x0.replaceChildren(x1),
      gU: x0 => x0.loader,
      h: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      hB: (b, o) => new DataView(b, o),
      hC: x0 => x0.length,
      hD: s => s.trim(),
      hE: x0 => x0.y,
      hF: (x0,x1) => { x0.content = x1 },
      hG: x0 => x0.status,
      hH: x0 => x0.pathname,
      hI: x0 => x0.document,
      hJ: (x0,x1,x2,x3) => x0.sqlite3_bind_int64(x1,x2,x3),
      hK: x0 => x0.byteLength,
      hL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      hM: (x0,x1) => x0.getKey(x1),
      hN: (x0,x1) => { x0.height = x1 },
      hO: x0 => x0.style,
      hP: x0 => x0.code,
      hQ: (x0,x1) => x0.share(x1),
      hR: (x0,x1) => { x0.whiteBalanceMode = x1 },
      hS: x0 => x0.text,
      hT: (x0,x1,x2) => x0.setAttribute(x1,x2),
      hU: () => globalThis._flutter,
      i: (x0,x1) => ({initializeEngine: x0,autoStart: x1}),
      iB: (b, o, l) => new DataView(b, o, l),
      iC: (string, token) => string.split(token),
      iD: x0 => x0.classList,
      iE: x0 => x0.x,
      iF: (x0,x1) => { x0.name = x1 },
      iG: (x0,x1,x2) => x0.set(x1,x2),
      iH: (x0,x1) => x0.querySelectorAll(x1),
      iI: (x0,x1) => x0.getRandomValues(x1),
      iJ: x0 => globalThis.BigInt(x0),
      iK: x0 => x0.synchronizationBuffer,
      iL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      iM: (x0,x1) => x0.delete(x1),
      iN: (x0,x1) => { x0.width = x1 },
      iO: (x0,x1) => { x0.src = x1 },
      iP: (x0,x1,x2) => x0.close(x1,x2),
      iQ: x0 => x0.message,
      iR: x0 => x0.whiteBalanceMode,
      iS: x0 => x0.format,
      iT: (x0,x1) => { x0.accept = x1 },
      j: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      jB: Function.prototype.call.bind(DataView.prototype.getFloat64),
      jC: o => o instanceof Array,
      jD: x0 => x0.relatedTarget,
      jE: x0 => x0.top,
      jF: (x0,x1) => x0.removeChild(x1),
      jG: x0 => x0.arrayBuffer(),
      jH: (x0,x1) => x0.removeProperty(x1),
      jI: () => globalThis.crypto,
      jJ: (o, a) => o + a,
      jK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      jL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      jM: (x0,x1) => x0.put(x1),
      jN: x0 => x0.convertToBlob(),
      jO: () => globalThis.document,
      jP: (x0,x1) => x0.close(x1),
      jQ: x0 => x0.click(),
      jR: (x0,x1) => { x0.exposureMode = x1 },
      jS: x0 => x0.bytes,
      jT: (x0,x1) => { x0.multiple = x1 },
      k: x0 => new Promise(x0),
      kB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float64Array) return 1;
        return 2;
      },
      kC: (a, i) => a[i],
      kD: x0 => x0.hasFocus(),
      kE: x0 => x0.left,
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
      kN: (x0,x1,x2) => new ImageData(x0,x1,x2),
      kO: x0 => x0.src,
      kP: x0 => x0.close(),
      kQ: x0 => x0.remove(),
      kR: x0 => x0.exposureMode,
      kS: x0 => x0.y,
      kT: (x0,x1) => { x0.type = x1 },
      l: (x0,x1,x2) => x0.call(x1,x2),
      lB: Function.prototype.call.bind(DataView.prototype.setFloat64),
      lC: a => a.length,
      lD: x0 => x0.shiftKey,
      lE: x0 => x0.scrollTop,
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
      lN: (x0,x1) => x0.getContext(x1),
      lO: x0 => x0.decode(),
      lP: (x0,x1) => x0.send(x1),
      lQ: x0 => x0.children,
      lR: (x0,x1) => { x0.focusMode = x1 },
      lS: x0 => x0.x,
      lT: (x0,x1) => x0.getAttribute(x1),
      m: (constructor, args) => {
        const factoryFunction = constructor.bind.apply(
            constructor, [null, ...args]);
        return new factoryFunction();
      },
      mB: (t, s) => t.set(s),
      mC: (x0,x1) => x0.test(x1),
      mD: x0 => x0.body,
      mE: x0 => x0.offsetTop,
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
      mN: (x0,x1) => new OffscreenCanvas(x0,x1),
      mO: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      mP: x0 => x0.readyState,
      mQ: x0 => x0.body,
      mR: x0 => x0.focusMode,
      mS: x0 => x0.bottomLeft,
      mT: (x0,x1) => x0.debug(x1),
      n: x0 => new Array(x0),
      nB: Function.prototype.call.bind(DataView.prototype.setFloat32),
      nC: x0 => x0.userAgent,
      nD: x0 => x0.visibilityState,
      nE: x0 => x0.scrollLeft,
      nF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      nG: (handle) => clearInterval(handle),
      nH: (x0,x1) => { x0.value = x1 },
      nI: (o, p) => p in o,
      nJ: (x0,x1) => x0.sqlite3_stmt_isexplain(x1),
      nK: x0 => x0.close(),
      nL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3,x4) { return wasmFunction(f,arguments.length,x0,x1,x2,x3,x4) }),
      nM: x0 => x0.port2,
      nN: x0 => x0.allocationSize(),
      nO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      nP: (x0,x1) => { x0.binaryType = x1 },
      nQ: (x0,x1) => { x0.download = x1 },
      nR: x0 => x0.enumerateDevices(),
      nS: x0 => x0.bottomRight,
      nT: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      o: o => [o],
      oB: Function.prototype.call.bind(DataView.prototype.getFloat32),
      oC: x0 => x0.navigator,
      oD: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      oE: x0 => x0.offsetLeft,
      oF: x0 => ({runApp: x0}),
      oG: (ms, c) =>
      setInterval(() => dartInstance.exports.$invokeCallback(c), ms),
      oH: (x0,x1) => { x0.value = x1 },
      oI: x0 => x0.groups,
      oJ: (x0,x1) => x0.dart_sqlite3_free(x1),
      oK: x0 => x0.getSize(),
      oL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      oM: (x0,x1) => new SharedWorker(x0,x1),
      oN: (x0,x1) => x0.copyTo(x1),
      oO: (x0,x1,x2) => x0.addEventListener(x1,x2),
      oP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      oQ: (x0,x1) => { x0.display = x1 },
      oR: x0 => x0.deviceId,
      oS: x0 => x0.topRight,
      oT: x0 => ({createScriptURL: x0}),
      p: (o0, o1) => [o0, o1],
      pB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      pC: Function.prototype.call.bind(String.prototype.toLowerCase),
      pD: x0 => x0.disconnect(),
      pE: x0 => x0.offsetParent,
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
      pN: (x0,x1) => { x0.height = x1 },
      pO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      pP: (x0,x1) => { x0.onmessage = x1 },
      pQ: x0 => x0.style,
      pR: x0 => x0.kind,
      pS: x0 => x0.topLeft,
      pT: (x0,x1,x2) => x0.createPolicy(x1,x2),
      q: (o0, o1, o2) => [o0, o1, o2],
      qB: Function.prototype.call.bind(DataView.prototype.getUint32),
      qC: Object.is,
      qD: x0 => new Intl.Locale(x0),
      qE: x0 => x0.offsetY,
      qF: Function.prototype.call.bind(DataView.prototype.setBigInt64),
      qG: () => new MessageChannel(),
      qH: x0 => x0.selectionDirection,
      qI: (a, s, e) => a.slice(s, e),
      qJ: (x0,x1,x2,x3,x4,x5) => x0.sqlite3_exec(x1,x2,x3,x4,x5),
      qK: x0 => ({at: x0}),
      qL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      qM: x0 => x0.port,
      qN: (x0,x1) => { x0.width = x1 },
      qO: x0 => x0.send(),
      qP: (x0,x1,x2,x3,x4,x5) => ({method: x0,headers: x1,body: x2,credentials: x3,redirect: x4,signal: x5}),
      qQ: (x0,x1) => { x0.href = x1 },
      qR: x0 => x0.mediaDevices,
      qS: x0 => x0.position,
      qT: (x0,x1) => x0.createScriptURL(x1),
      r: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      rB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      rC: x0 => x0.vendor,
      rD: x0 => x0.region,
      rE: x0 => x0.offsetX,
      rF: (o, start, length) => new BigInt64Array(o.buffer, o.byteOffset + start, length),
      rG: x0 => new BroadcastChannel(x0),
      rH: x0 => x0.selectionStart,
      rI: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      rJ: (x0,x1) => x0.sqlite3_close_v2(x1),
      rK: x0 => x0.flush(),
      rL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      rM: x0 => x0.baseURI,
      rN: (x0,x1) => x0.toDataURL(x1),
      rO: x0 => x0.status,
      rP: (x0,x1) => globalThis.fetch(x0,x1),
      rQ: (x0,x1,x2) => ({files: x0,title: x1,text: x2}),
      rR: x0 => x0.facingMode,
      rS: x0 => x0.isValid,
      rT: (x0,x1) => { x0.nonce = x1 },
      s: (x0,x1,x2) => { x0[x1] = x2 },
      sB: Function.prototype.call.bind(DataView.prototype.getInt32),
      sC: (x0,x1) => x0.createTextNode(x1),
      sD: x0 => x0.script,
      sE: (o, p, r) => o.replace(p, () => r),
      sF: o => o.byteLength,
      sG: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      sH: x0 => x0.selectionEnd,
      sI: (x0,x1) => x0.postMessage(x1),
      sJ: (x0,x1,x2) => x0.sqlite3_column_name(x1,x2),
      sK: (x0,x1) => x0.write(x1),
      sL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      sM: () => globalThis.document,
      sN: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      sO: x0 => x0.response,
      sP: (x0,x1) => x0.get(x1),
      sQ: (x0,x1) => ({files: x0,text: x1}),
      sR: x0 => x0.mediaDevices,
      sS: (x0,x1,x2,x3) => ({formats: x0,tryHarder: x1,tryRotate: x2,tryInvert: x3}),
      sT: (x0,x1) => x0.querySelectorAll(x1),
      t: (o, p) => o[p],
      tB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      tC: (x0,x1) => { x0.id = x1 },
      tD: x0 => x0.language,
      tE: (o, p, r) => o.replaceAll(p, () => r),
      tF: () => typeof dartUseDateNowForTicks !== "undefined",
      tG: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      tH: x0 => x0.value,
      tI: x0 => x0.close(),
      tJ: (x0,x1,x2) => x0.sqlite3_column_blob(x1,x2),
      tK: (x0,x1,x2) => x0.write(x1,x2),
      tL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      tM: x0 => new WeakRef(x0),
      tN: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9) => x0.drawImage(x1,x2,x3,x4,x5,x6,x7,x8,x9),
      tO: (x0,x1,x2) => x0.setRequestHeader(x1,x2),
      tP: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      tQ: (x0,x1) => ({files: x0,title: x1}),
      tR: () => globalThis.BarcodeDetector.getSupportedFormats(),
      tS: (x0,x1,x2) => ({tryHarder: x0,tryRotate: x1,tryInvert: x2}),
      tT: (x0,x1) => x0.item(x1),
      u: () => globalThis,
      uB: o => o instanceof Uint16Array,
      uC: (x0,x1) => { x0.nonce = x1 },
      uD: x0 => x0.languages,
      uE: x0 => x0.deltaMode,
      uF: () => Date.now(),
      uG: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uH: x0 => x0.selectionDirection,
      uI: (x0,x1) => ({i: x0,p: x1}),
      uJ: (x0,x1,x2) => x0.sqlite3_column_bytes(x1,x2),
      uK: x0 => x0.createSyncAccessHandle(),
      uL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3,x4) { return wasmFunction(f,arguments.length,x0,x1,x2,x3,x4) }),
      uM: x0 => x0.deref(),
      uN: (x0,x1) => x0.getContext(x1),
      uO: (x0,x1) => { x0.responseType = x1 },
      uP: (x0,x1) => x0.forEach(x1),
      uQ: x0 => ({files: x0}),
      uR: x0 => x0.reset,
      uS: () => globalThis.ZXingWASM,
      uT: x0 => x0.nonce,
      v: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      vB: Function.prototype.call.bind(DataView.prototype.getUint16),
      vC: x0 => x0.nonce,
      vD: (x0,x1) => x0.observe(x1),
      vE: x0 => x0.deltaY,
      vF: () => 1000 * performance.now(),
      vG: x0 => globalThis.Array.isArray(x0),
      vH: x0 => x0.selectionStart,
      vI: () => new Array(),
      vJ: (x0,x1,x2) => x0.sqlite3_column_text(x1,x2),
      vK: x0 => ({create: x0}),
      vL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      vM: () => globalThis.WeakRef,
      vN: x0 => x0.displayHeight,
      vO: () => new XMLHttpRequest(),
      vP: x0 => x0.statusText,
      vQ: (x0,x1) => ({title: x0,text: x1}),
      vR: x0 => x0.stopContinuousDecode,
      vS: (x0,x1) => { x0.height = x1 },
      vT: x0 => x0.length,
      w: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      wB: o => o instanceof Int16Array,
      wC: () => globalThis.window.flutterConfiguration,
      wD: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      wE: x0 => x0.deltaX,
      wF: (x0,x1) => x0.requestAnimationFrame(x1),
      wG: x0 => x0.table,
      wH: x0 => x0.selectionEnd,
      wI: (x0,x1) => ({c: x0,r: x1}),
      wJ: (x0,x1,x2) => x0.sqlite3_column_double(x1,x2),
      wK: (x0,x1,x2) => x0.getFileHandle(x1,x2),
      wL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      wM: (a, i) => a.splice(i, 1),
      wN: x0 => x0.format,
      wO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      wP: x0 => x0.url,
      wQ: x0 => ({text: x0}),
      wR: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      wS: (x0,x1) => { x0.width = x1 },
      wT: (x0,x1) => { x0.src = x1 },
      x: (x0,x1) => ({addView: x0,removeView: x1}),
      xB: Function.prototype.call.bind(DataView.prototype.getInt16),
      xC: (x0,x1) => x0.attachShadow(x1),
      xD: x0 => new ResizeObserver(x0),
      xE: x0 => x0.wheelDeltaY,
      xF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      xG: x0 => x0.kind,
      xH: (x0,x1) => { x0.name = x1 },
      xI: (x0,x1) => { x0.onmessage = x1 },
      xJ: x0 => globalThis.Number(x0),
      xK: x0 => ({create: x0}),
      xL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      xM: a => a.pop(),
      xN: x0 => x0.height,
      xO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      xP: x0 => x0.status,
      xQ: () => ({}),
      xR: (x0,x1,x2,x3) => x0.call(x1,x2,x3),
      xS: x0 => x0.height,
      xT: x0 => x0.trustedTypes,
      y: (l, r) => l === r,
      yB: o => o instanceof Uint8ClampedArray,
      yC: (x0,x1) => x0.createElement(x1),
      yD: (x0,x1) => x0.getPropertyValue(x1),
      yE: x0 => x0.wheelDeltaX,
      yF: x0 => x0.now(),
      yG: x0 => x0.data,
      yH: (x0,x1) => { x0.placeholder = x1 },
      yI: (o, a) => o == a,
      yJ: x0 => globalThis.Number.isSafeInteger(x0),
      yK: (x0,x1,x2) => x0.getDirectoryHandle(x1,x2),
      yL: (x0,x1) => x0.getBigInt64(x1),
      yM: (x0,x1,x2) => x0.insertBefore(x1,x2),
      yN: (x0,x1,x2,x3,x4) => x0.getImageData(x1,x2,x3,x4),
      yO: (x0,x1,x2) => x0.addEventListener(x1,x2),
      yP: x0 => x0.getReader(),
      yQ: (x0,x1,x2) => new File(x0,x1,x2),
      yR: x0 => x0.text,
      yS: x0 => x0.width,
      yT: () => globalThis.console,
      z: x0 => x0.random(),
      zB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      zC: x0 => x0.scale,
      zD: x0 => globalThis.parseFloat(x0),
      zE: x0 => x0.bottom,
      zF: x0 => x0.performance,
      zG: x0 => x0.close(),
      zH: (x0,x1) => { x0.autocomplete = x1 },
      zI: (o, t) => typeof o === t,
      zJ: (o, a) => o % a,
      zK: (x0,x1) => new URL(x0,x1),
      zL: (x0,x1) => x0.getInt32(x1),
      zM: x0 => x0.id,
      zN: x0 => x0.data,
      zO: x0 => x0.visibilityState,
      zP: x0 => x0.read(),
      zQ: (x0,x1) => { x0.type = x1 },
      zR: x0 => x0.barcodeFormat,
      zS: (x0,x1) => { x0.srcObject = x1 },
      zT: x0 => x0.trustedTypes,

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
