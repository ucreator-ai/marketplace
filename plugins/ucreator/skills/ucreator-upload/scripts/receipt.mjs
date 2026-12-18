// One private JSON receipt per command. A terminal can stay open after Enter.
export function readReceipt(maxLength, input = process.stdin, timeoutMs = 30000) {
  return new Promise((resolve, reject) => {
    let raw = "";
    let restore = false;
    const timer = setTimeout(fail, timeoutMs);
    function cleanup() {
      clearTimeout(timer);
      input.pause();
      input.off("data", data);
      input.off("end", end);
      input.off("error", fail);
      // On Windows, restoring cooked mode inside the data callback can block on a second Enter.
      // Let pause() stop the pending terminal read first.
      if (restore) setImmediate(() => input.setRawMode(false));
      if (!input.isTTY && input === process.stdin) input.unref?.();
    }
    function fail() {
      cleanup();
      reject(new Error("Invalid or incomplete private input."));
    }
    function end() {
      parse(true);
    }
    function parse(final) {
      let value;
      try {
        value = JSON.parse(raw);
      } catch {
        // Preserve formatted JSON from existing pipes that close after writing.
        if (final || input.isTTY) fail();
        return;
      }
      if (!value || typeof value !== "object" || Array.isArray(value)) return fail();
      cleanup();
      resolve(value);
    }
    function data(chunk) {
      if (/[\x03\x04\x1a]/.test(chunk)) return fail();
      raw += chunk;
      if (raw.length > maxLength + 2 || raw.trimEnd().length > maxLength) return fail();
      if (/[\r\n]\s*$/.test(chunk)) parse(false);
    }
    try {
      if (input.isTTY && !input.isRaw) {
        input.setRawMode(true);
        restore = true;
      }
      input.setEncoding("utf8");
      input.once("error", fail);
      input.once("end", end);
      input.on("data", data);
      if (input.isTTY) process.stderr.write("Ready for private JSON input.\n");
    } catch {
      fail();
    }
  });
}
