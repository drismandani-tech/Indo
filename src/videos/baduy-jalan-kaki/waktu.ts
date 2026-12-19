import data from './waktu.json';

export type Kata = {text: string; startMs: number; endMs: number; baris: number};
export type Baris = {no: number; tokoh: string; teks: string; mulai: number; selesai: number};

export const waktu = data as {sumber: string; durasi: number; baris: Baris[]; kata: Kata[]};

/** Detik mulai kata ke-k (0 = kata pertama) pada baris nomor `no`. */
export const mulaiKata = (no: number, k = 0) => {
	const kata = waktu.kata.filter((w) => w.baris === no);
	return kata[Math.min(k, kata.length - 1)].startMs / 1000;
};
