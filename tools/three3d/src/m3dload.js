// 讀 tools/three3d/stl2bin.py 轉好的 .bin 模型，回傳平面著色用的網格和 CAD 感的邊線。
import { BufferGeometry, BufferAttribute, EdgesGeometry } from 'three';

const cache = {};
export function loadBin(url) {
  return cache[url] = cache[url] || fetch(url).then(r => r.arrayBuffer()).then(buf => {
    const dv = new DataView(buf);
    if (String.fromCharCode(...new Uint8Array(buf, 0, 4)) !== 'M3D1') throw new Error('bad model');
    const nv = dv.getUint32(4, true), nt = dv.getUint32(8, true);
    const f = new Float32Array(buf, 12, 6);
    const q = new Uint16Array(buf, 36, nv * 3);
    const p = new Float32Array(nv * 3);
    for (let i = 0; i < nv * 3; i++) p[i] = f[i % 3] + q[i] / 65535 * f[3 + i % 3];
    const off = 36 + nv * 6;
    const idx = nv < 65536 ? new Uint16Array(buf.slice(off, off + nt * 6)) : new Uint32Array(buf.slice(off, off + nt * 12));
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(p, 3));
    g.setIndex(new BufferAttribute(idx, 1));
    const mesh = g.toNonIndexed(); mesh.computeVertexNormals();
    mesh.computeBoundingBox(); mesh.computeBoundingSphere();
    return { mesh, edges: new EdgesGeometry(g, 28), size: [f[3], f[4], f[5]] };
  });
}
