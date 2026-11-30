#!/usr/bin/env python3
"""make-loop.py: fold a generated clip into a seamless loop (crossfade the tail into the head), scale it, and encode
H.264 with macOS VideoToolbox (tools/encode-h264.swift). Also writes a WebP poster (the loop's first frame).
    python3 -I tools/make-loop.py <in.mp4> <out.mp4> <poster.webp> [width=1280] [kbps=2600] [fade_s=0.8]"""
import os, subprocess, sys
import cv2, numpy as np
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
src, out, poster = sys.argv[1:4]
W = int(sys.argv[4]) if len(sys.argv) > 4 else 1280
KBPS = int(sys.argv[5]) if len(sys.argv) > 5 else 2600
FADE = float(sys.argv[6]) if len(sys.argv) > 6 else 0.8
cap = cv2.VideoCapture(src); fps = cap.get(cv2.CAP_PROP_FPS) or 24
frames = []
while True:
    ok, f = cap.read()
    if not ok: break
    h = int(round(f.shape[0] * W / f.shape[1] / 2) * 2)
    frames.append(cv2.resize(f, (W, h), interpolation=cv2.INTER_AREA))
N = len(frames); K = max(2, int(round(FADE * fps))); L = N - K
H = frames[0].shape[0]
seq = []
for i in range(L):
    if i < L - K: seq.append(frames[i + K])
    else:
        j = i - (L - K); a = (j + 1) / (K + 1)
        seq.append(cv2.addWeighted(frames[i + K], 1 - a, frames[j], a, 0))
BIN = os.path.join(ROOT, 'private/bin/encode-h264')
if not os.path.exists(BIN):
    subprocess.check_call(['swiftc', '-O', os.path.join(ROOT, 'tools/encode-h264.swift'), '-o', BIN])
p = subprocess.Popen([BIN, out, str(W), str(H), str(int(round(fps))), str(len(seq)), str(KBPS)], stdin=subprocess.PIPE)
for f in seq: p.stdin.write(cv2.cvtColor(f, cv2.COLOR_BGR2BGRA).tobytes())
p.stdin.close(); rc = p.wait()
Image.fromarray(cv2.cvtColor(seq[0], cv2.COLOR_BGR2RGB)).save(poster, 'WEBP', quality=78)
print(out, 'frames', len(seq), 'fps', fps, 'size', W, H, 'bytes', os.path.getsize(out), 'rc', rc)
