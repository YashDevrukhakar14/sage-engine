import assert from "node:assert/strict";
import { test } from "node:test";
import { getTopEndpointHotspots, RollingEventWindow } from "../src/hooks/rollingEventWindow.js";

test("rolling event window retains the inclusive five-second boundary", () => {
  const window = new RollingEventWindow(5000);

  assert.equal(window.add(1000), 1);
  assert.equal(window.add(6000), 2);
  assert.equal(window.add(6001), 2);
});

test("rolling event window compacts expired entries without changing the count", () => {
  const window = new RollingEventWindow(5, 2);
  for (let timestamp = 0; timestamp <= 100; timestamp += 1) {
    window.add(timestamp);
  }

  assert.equal(window.add(101), 6);
  assert.ok(window.timestamps.length < 10);
});

test("endpoint ranking returns the same top five and dominant classes", () => {
  const stats = new Map([
    ["/a", { total: 3, classCounts: { human: 2, scraper: 1, flood: 0, recon: 0 } }],
    ["/b", { total: 7, classCounts: { human: 1, scraper: 4, flood: 2, recon: 0 } }],
    ["/c", { total: 5, classCounts: { human: 0, scraper: 0, flood: 5, recon: 0 } }],
    ["/d", { total: 1, classCounts: { human: 0, scraper: 0, flood: 0, recon: 1 } }],
    ["/e", { total: 4, classCounts: { human: 1, scraper: 3, flood: 0, recon: 0 } }],
    ["/f", { total: 2, classCounts: { human: 2, scraper: 0, flood: 0, recon: 0 } }],
  ]);

  assert.deepEqual(
    getTopEndpointHotspots(stats).map(({ path, hits, dominantClass }) => [path, hits, dominantClass]),
    [
      ["/b", 7, "scraper"],
      ["/c", 5, "flood"],
      ["/e", 4, "scraper"],
      ["/a", 3, "human"],
      ["/f", 2, "human"],
    ],
  );
});
