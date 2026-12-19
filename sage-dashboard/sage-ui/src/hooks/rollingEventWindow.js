export class RollingEventWindow {
  constructor(windowMs, compactThreshold = 1024) {
    this.windowMs = windowMs;
    this.compactThreshold = compactThreshold;
    this.timestamps = [];
    this.start = 0;
  }

  add(timestamp) {
    this.timestamps.push(timestamp);
    const cutoff = timestamp - this.windowMs;
    while (this.start < this.timestamps.length && this.timestamps[this.start] < cutoff) {
      this.start += 1;
    }

    if (this.start >= this.compactThreshold && this.start * 2 >= this.timestamps.length) {
      this.timestamps = this.timestamps.slice(this.start);
      this.start = 0;
    }

    return this.timestamps.length - this.start;
  }
}

export function getTopEndpointHotspots(endpointStats) {
  return Array.from(endpointStats.entries())
    .map(([path, stats]) => {
      const classCounts = Object.entries(stats.classCounts);
      const dominantClass = classCounts.reduce(
        (best, current) => (current[1] > best[1] ? current : best),
        ["human", 0],
      )[0];
      return { path, hits: stats.total, dominantClass };
    })
    .sort((a, b) => b.hits - a.hits)
    .slice(0, 5);
}
