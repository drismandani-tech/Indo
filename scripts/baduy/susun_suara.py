"""Potong file suara per tokoh menjadi per kalimat, susun sesuai urutan naskah,
lalu samakan kekerasan suara ke -14 LUFS.
python3 -I susun_suara.py <script.txt> <folder berisi kang-ulik.mp3, mbah-ratmi.mp3, mbak-tika.mp3> <voiceover.mp3>
Hasil tambahan: susunan.json (detik mulai/selesai tiap kalimat) di folder yang sama dengan voiceover."""
import json, os, re, subprocess, sys

SCRIPT, SRC, OUT = sys.argv[1:4]
FILE = {'KANG ULIK': 'kang-ulik', 'MBAH RATMI': 'mbah-ratmi', 'MBAK TIKA': 'mbak-tika'}
rows = [l.split(':', 1)[0].strip() for l in open(SCRIPT, encoding='utf-8') if l.strip() and not l.startswith('#')]

def durasi(f):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).decode())

def cari_file(nama):
    for ext in ('mp3', 'wav', 'm4a'):
        p = os.path.join(SRC, f'{nama}.{ext}')
        if os.path.exists(p): return p
    sys.exit(f'File suara {nama} tidak ditemukan di {SRC}')

def potong(nama, n):
    f = cari_file(nama); total = durasi(f)
    log = subprocess.run(['ffmpeg', '-i', f, '-af', 'silencedetect=noise=-38dB:d=0.3', '-f', 'null', '-'], capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]
    en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
    sil = list(zip(st, en + [total] * (len(st) - len(en))))
    awal = sil[0][1] if sil and sil[0][0] < 0.05 else 0.0
    akhir = sil[-1][0] if sil and sil[-1][1] >= total - 0.05 else total
    dalam = [s for s in sil if s[0] > awal + 0.1 and s[1] < akhir - 0.1]
    if len(dalam) < n - 1:
        sys.exit(f'{nama}: hanya ketemu {len(dalam)} jeda, butuh {n-1}. Beri jeda lebih panjang antar kalimat.')
    pilih = sorted(sorted(dalam, key=lambda s: s[1] - s[0], reverse=True)[:n - 1])
    batas = [awal] + [x for s in pilih for x in s] + [akhir]
    return f, [(batas[2 * i], batas[2 * i + 1]) for i in range(n)]

seg = {}
for tokoh, nama in FILE.items():
    n = rows.count(tokoh)
    if n: seg[tokoh] = potong(nama, n)

os.makedirs('/tmp/susun', exist_ok=True); os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True)
pakai = {t: 0 for t in seg}; daftar = []; t = 0.25; info = []
for i, tokoh in enumerate(rows):
    f, parts = seg[tokoh]; a, b = parts[pakai[tokoh]]; pakai[tokoh] += 1
    a = max(0, a - 0.05); b = b + 0.08
    out = f'/tmp/susun/{i:02d}.wav'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{a:.3f}', '-to', f'{b:.3f}', '-i', f, '-ar', '44100', '-ac', '1', out], check=True)
    jeda = 0.25 if i == 0 else (0.45 if rows[i - 1] != tokoh else 0.3)
    if i: t += jeda
    d = durasi(out); info.append({'no': i + 1, 'tokoh': tokoh, 'mulai': round(t, 3), 'selesai': round(t + d, 3)}); t += d
    daftar.append((jeda, out))

# gabung dengan jeda hening
inputs = []; filt = []
for k, (jeda, f) in enumerate(daftar):
    inputs += ['-i', f]
    filt.append(f'[{k}]adelay={int(jeda*1000)}|{int(jeda*1000)}[a{k}]')
filt.append(''.join(f'[a{k}]' for k in range(len(daftar))) + f'concat=n={len(daftar)}:v=0:a=1,apad=pad_dur=1.0[out]')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *inputs, '-filter_complex', ';'.join(filt), '-map', '[out]', '/tmp/susun/gabung.wav'], check=True)

# loudnorm dua tahap ke -14 LUFS
m = subprocess.run(['ffmpeg', '-i', '/tmp/susun/gabung.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
j = json.loads(m[m.rindex('{'):m.rindex('}') + 1])
af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}"
      f":measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/susun/gabung.wav', '-af', af, '-ar', '44100', '-b:a', '192k', OUT], check=True)
json.dump(info, open(os.path.join(os.path.dirname(OUT), 'susunan.json'), 'w'), indent=1)
print('durasi', round(durasi(OUT), 2))
