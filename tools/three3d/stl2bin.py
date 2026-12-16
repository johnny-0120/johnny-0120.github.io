"""把 STL 轉成網站用的小檔（.bin）：去掉重複頂點、座標量化成 16 位元整數。
用法：python tools/three3d/stl2bin.py 輸入.stl 輸出.bin
格式（little-endian）：
  'M3D1' | uint32 頂點數 | uint32 三角形數 | float32×3 最小值 | float32×3 範圍
  | uint16×3×頂點數（量化座標） | uint16 或 uint32 ×3×三角形數（頂點數 < 65536 用 uint16）
"""
import struct, sys
import numpy as np


def load_stl(path):
    b = open(path, 'rb').read()
    n = struct.unpack('<I', b[80:84])[0]
    if 84 + n * 50 == len(b):
        a = np.frombuffer(b[84:84 + n * 50], dtype=np.dtype([('n', '<3f4'), ('v', '<9f4'), ('x', '<u2')]))
        return a['v'].reshape(-1, 3).astype(np.float64)
    v = [list(map(float, l.split()[1:4])) for l in b.decode(errors='ignore').splitlines() if l.strip().startswith('vertex')]
    return np.array(v, dtype=np.float64)


def main(src, dst):
    v = load_stl(src)
    mn = v.min(0); rng = v.max(0) - mn; rng[rng == 0] = 1
    q = np.round((v - mn) / rng * 65535).astype(np.uint16)
    uniq, idx = np.unique(q, axis=0, return_inverse=True)
    idx = idx.reshape(-1, 3)
    idx = idx[(idx[:, 0] != idx[:, 1]) & (idx[:, 1] != idx[:, 2]) & (idx[:, 0] != idx[:, 2])]
    it = np.uint16 if len(uniq) < 65536 else np.uint32
    with open(dst, 'wb') as f:
        f.write(b'M3D1' + struct.pack('<II', len(uniq), len(idx)) + struct.pack('<6f', *mn, *rng))
        f.write(uniq.astype('<u2').tobytes()); f.write(idx.astype(it).tobytes())
    print(dst, len(uniq), 'verts', len(idx), 'tris', 'size', [round(x, 1) for x in rng], 'mm')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
