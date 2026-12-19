"""Potong file suara per tokoh menjadi per kalimat (pakai timestamp whisper per tokoh,
jadi tetap bisa walau ElevenLabs tidak memberi jeda), susun sesuai urutan naskah,
padatkan jeda panjang, opsional percepat per tokoh, lalu samakan ke -14 LUFS.

python3 -I susun_suara.py <script.txt> <folder sumber> <folder whisper per tokoh> <voiceover.mp3> [tokoh=tempo ...]
contoh tempo: mbah-ratmi=1.2 kang-ulik=1.05
Folder sumber berisi kang-ulik.mp3, mbah-ratmi.mp3, mbak-tika.mp3.
Folder whisper berisi kang-ulik.json, dst (dari whisper.mjs).
Hasil tambahan: susunan.json di folder voiceover."""
import json, os, re, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from selaras import selaraskan

SCRIPT, SRC, WH, OUT = sys.argv[1:5]
# argumen tambahan: tokoh=tempo (mis. mbah-ratmi=1.3) atau batas:tokoh:no_baris=detik
# (paksa titik potong sebelum baris naskah no_baris, dalam detik file sumber tokoh itu)
TEMPO = {a.split('=')[0]: float(a.split('=')[1]) for a in sys.argv[5:] if not a.startswith('batas:')}
PAKSA = {(a.split(':')[1], int(a.split(':')[2].split('=')[0])): float(a.split('=')[1]) for a in sys.argv[5:] if a.startswith('batas:')}
FILE = {'KANG ULIK': 'kang-ulik', 'MBAH RATMI': 'mbah-ratmi', 'MBAK TIKA': 'mbak-tika', 'SI OYEN': 'si-oyen'}
SR = 44100
rows = []
for l in open(SCRIPT, encoding='utf-8'):
    if l.strip() and not l.startswith('#'):
        w, t = l.split(':', 1); rows.append((w.strip(), re.sub(r'\[[^\]]*\]', '', t).split()))

def baca(f):
    raw = subprocess.check_output(['ffmpeg', '-loglevel', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'])
    return np.frombuffer(raw, dtype=np.float32).copy()

def titik_sunyi(x, a, b):
    """Detik paling sunyi (jendela 30 ms) antara a dan b."""
    i0, i1 = int(a * SR), int(b * SR); w = int(0.03 * SR)
    if i1 - i0 <= w: return (a + b) / 2
    seg = x[i0:i1] ** 2
    e = np.convolve(seg, np.ones(w) / w, mode='valid')
    return (i0 + int(np.argmin(e)) + w // 2) / SR

def padatkan(y, maks=0.22, ambang=0.012):
    """Pendekkan jeda hening di dalam kalimat yang lebih dari `maks` detik."""
    w = int(0.02 * SR); n = len(y) // w
    if n == 0: return y
    rms = np.sqrt((y[:n * w].reshape(n, w) ** 2).mean(1))
    keep = np.ones(n, bool); run = 0
    for i in range(n):
        run = run + 1 if rms[i] < ambang else 0
        if run * 0.02 > maks: keep[i] = False
    return np.concatenate([y[:n * w].reshape(n, w)[keep].ravel(), y[n * w:]])

potongan = {}
for tokoh, nama in FILE.items():
    idx = [i for i, (w, _) in enumerate(rows) if w == tokoh]
    if not idx: continue
    x = baca(os.path.join(SRC, f'{nama}.mp3'))
    kata, milik = [], []
    for i in idx:
        kata += rows[i][1]; milik += [i] * len(rows[i][1])
    h = selaraskan(kata, json.load(open(os.path.join(WH, f'{nama}.json'))))
    awal = [min(h[k][0] for k in range(len(kata)) if milik[k] == i) / 1000 for i in idx]
    akhir = [max(h[k][1] for k in range(len(kata)) if milik[k] == i) / 1000 for i in idx]
    batas = [max(0, awal[0] - 0.15)]
    for j in range(1, len(idx)):
        paksa = PAKSA.get((nama, idx[j] + 1))
        batas.append(paksa if paksa is not None else titik_sunyi(x, akhir[j - 1] - 0.45, awal[j] + 0.2))
    print(nama, 'titik potong:', [round(b, 2) for b in batas])
    batas.append(len(x) / SR)
    for j, i in enumerate(idx):
        y = x[int(batas[j] * SR):int(batas[j + 1] * SR)]
        # buang hening di ujung
        lv = np.where(np.abs(y) > 0.01)[0]
        if len(lv): y = y[max(0, lv[0] - int(0.03 * SR)):lv[-1] + int(0.08 * SR)]
        y = padatkan(y)
        tp = TEMPO.get(nama, 1.0)
        if abs(tp - 1) > 1e-3:
            p = subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'atempo={tp}', '-f', 'f32le', '-'],
                               input=y.astype(np.float32).tobytes(), capture_output=True, check=True)
            y = np.frombuffer(p.stdout, dtype=np.float32)
        fade = int(0.01 * SR); y = y.copy(); y[:fade] *= np.linspace(0, 1, fade); y[-fade:] *= np.linspace(1, 0, fade)
        potongan[i] = y

out = [np.zeros(int(0.2 * SR), np.float32)]; t = 0.2; info = []
for i, (tokoh, kata) in enumerate(rows):
    if i:
        jeda = 0.3 if rows[i - 1][0] != tokoh else 0.15
        out.append(np.zeros(int(jeda * SR), np.float32)); t += jeda
    y = potongan[i]; d = len(y) / SR
    info.append({'no': i + 1, 'tokoh': tokoh, 'mulai': round(t, 3), 'selesai': round(t + d, 3)})
    out.append(y.astype(np.float32)); t += d
out.append(np.zeros(int(1.0 * SR), np.float32))
os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True)
tmp = '/tmp/susun-gabung.wav'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', tmp], input=np.concatenate(out).tobytes(), check=True)
m = subprocess.run(['ffmpeg', '-i', tmp, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
j = json.loads(m[m.rindex('{'):m.rindex('}') + 1])
af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}"
      f":measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-af', af, '-ar', '44100', '-b:a', '192k', OUT], check=True)
json.dump(info, open(os.path.join(os.path.dirname(os.path.abspath(OUT)), 'susunan.json'), 'w'), indent=1)
print('durasi', round(t + 1.0, 2), '| per tokoh:', {n: round(sum(len(potongan[i]) for i in potongan if rows[i][0] == k) / SR, 1) for k, n in FILE.items()})
