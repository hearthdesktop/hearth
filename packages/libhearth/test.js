/**
 * @type {typeof import(".")}
 */
const libHearth = require(".");
const test = require("node:test");
const assert = require("node:assert/strict");

test("requestBackground should return true (success)", () => {
    assert.strictEqual(libHearth.requestBackground(true, ["bash"]), true);
    assert.strictEqual(libHearth.requestBackground(false, []), true);
});

test("isStatusNotifierHostRegistered should return true", () => {
    assert.strictEqual(libHearth.isStatusNotifierHostRegistered(), true);
});
