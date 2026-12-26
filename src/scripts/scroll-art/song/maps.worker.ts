/** Runs maps.ts off the main thread. One question in, one answer out. */
import { diveAt, rings } from './maps';

onmessage = (e: MessageEvent) => {
  const m = e.data, out = m.kind === 'rings' ? rings(m.K, m.orbits, m.steps) : diveAt(m.s, m.cols, m.each, m.warm);
  postMessage(out, { transfer: out.kind === 'rings' ? [out.dust.buffer, out.golden.buffer] : [out.pts.buffer] } as StructuredSerializeOptions);
};
