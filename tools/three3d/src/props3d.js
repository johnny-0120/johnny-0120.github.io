// 節目單的 3D 道具。只放真的有建模檔的作品（火星車外艙，取自比賽用的列印檔）；
// 其他項目沒有真實模型，就只換背景照片，不放示意模型。null = 這一項不放 3D。
import { Group, Mesh, MeshStandardMaterial, LineBasicMaterial, LineSegments, Vector3, Box3 } from 'three';
import { loadBin } from './m3dload.js';

const BLUE = 0x3f72d8, NAVY = 0x16264a;
const std = (color, o = {}) => new MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.08, ...o });

function mars(base) {
  const g = new Group();
  loadBin(base + 'models/mars-shell.bin').then(m => {
    const inner = new Group();
    inner.add(new Mesh(m.mesh, std(BLUE, { roughness: 0.6, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 })));
    inner.add(new LineSegments(m.edges, new LineBasicMaterial({ color: NAVY, transparent: true, opacity: 0.6 })));
    inner.rotation.x = -Math.PI / 2;
    const bb = new Box3().setFromObject(inner), c = bb.getCenter(new Vector3()), r = bb.getSize(new Vector3()).length() / 2;
    inner.position.sub(c); const s = new Group(); s.add(inner); s.scale.setScalar(1.05 / r); g.add(s);
  }).catch(() => {});
  g.rotation.x = 0.35;
  return { g, tick: (t, dt) => { g.rotation.y += dt * 0.5; } };
}

// 順序對應節目單 .pg-item：火星車、量子、WordMemo、雷達、TRC、ESP32 小車、熱舞社
export const MAKERS = [mars, null, null, null, null, null, null];
