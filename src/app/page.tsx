import Link from "next/link";
import Image from "next/image";

export default function Home() {
  const topicCards = [1, 2, 3, 4, 5, 6, 7];

  const topClass = "home-top-bg";
  const bottomClass = "home-bottom-bg";

  return (
    <main className="bg-[#F6FAFF]">
      <section className={`${topClass} border-b border-white/30`}>
        <div className="hero-readable mx-auto max-w-6xl px-4 pb-7 pt-3 text-white">
          <Image
            src="/assets/home/main.png"
            alt="Bahasa Jepang Bisnis"
            width={900}
            height={340}
            className="mx-auto h-auto w-full max-w-[500px] object-contain"
            priority
          />
        </div>
      </section>

      <section className={`${bottomClass} border-b border-white/30`}>
        <div className="mx-auto min-h-[340px] max-w-6xl px-4 py-8">
          <div className="mx-auto mb-4 grid max-w-4xl gap-3 sm:grid-cols-2">
            <Link
              href="/materi"
              className="rounded-xl border border-white/35 bg-white/85 p-4 text-left text-[#173B64] shadow-md backdrop-blur"
            >
              <p className="text-xs font-bold tracking-[0.25em] text-[#FF4D6D]">DESKRIPSI</p>
              <p className="mt-1 text-5xl font-black leading-none">説明</p>
            </Link>
            <Link
              href="/materi"
              className="rounded-xl border border-white/35 bg-white/85 p-4 text-left text-[#173B64] shadow-md backdrop-blur"
            >
              <p className="text-xs font-bold tracking-[0.25em] text-[#FF4D6D]">MATERI</p>
              <p className="mt-1 text-4xl font-black leading-none">Pedoman Penggunaan</p>
            </Link>
          </div>

          <div className="mx-auto grid max-w-5xl gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {topicCards.map((topic) => (
              <Link
                key={topic}
                href="/materi"
                className="rounded-xl border border-white/45 bg-[#173B64]/42 px-4 py-3 text-white shadow-md backdrop-blur-sm transition hover:bg-[#173B64]/52"
              >
                <p className="text-[10px] font-bold tracking-[0.2em] text-[#FFD84D]">TOPIK {topic}</p>
                <p className="mt-1 text-4xl font-black leading-none">トピック{topic}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <p className="text-center text-xs font-bold tracking-[0.35em] text-[#FF4D6D]">ALUR BELAJAR</p>
        <h2 className="mt-2 text-center text-5xl font-black text-[#173B64]">Mulai belajar dalam 3 langkah</h2>
        <div className="mt-6 grid gap-3 md:grid-cols-3">
          <article className="rounded-xl border border-[#A3C4EB] bg-white p-5 shadow-sm">
            <p className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#173B64] text-sm font-black text-white">1</p>
            <h3 className="mt-4 text-3xl font-black text-[#173B64]">Pilih Materi</h3>
            <p className="mt-2 text-sm text-slate-600">Buka topik yang ingin dipelajari sesuai kebutuhan komunikasi bisnis.</p>
          </article>
          <article className="rounded-xl border border-[#A3C4EB] bg-white p-5 shadow-sm">
            <p className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#173B64] text-sm font-black text-white">2</p>
            <h3 className="mt-4 text-3xl font-black text-[#173B64]">Latihan Suara</h3>
            <p className="mt-2 text-sm text-slate-600">Dengarkan frasa Jepang lalu latihan pengucapan langsung dari browser.</p>
          </article>
          <article className="rounded-xl border border-[#A3C4EB] bg-white p-5 shadow-sm">
            <p className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#173B64] text-sm font-black text-white">3</p>
            <h3 className="mt-4 text-3xl font-black text-[#173B64]">Cek Jawaban</h3>
            <p className="mt-2 text-sm text-slate-600">Kerjakan soal dan klik untuk melihat pembahasan jawaban dengan cepat.</p>
          </article>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-10">
        <div className="rounded-2xl bg-[#173B64] px-6 py-7 text-white">
          <h3 className="text-4xl font-black">Siap memulai pembelajaran bisnis Jepang?</h3>
          <p className="mt-2 text-white/85">Akses materi visual, latihan suara, dan kuis interaktif untuk meningkatkan kemampuan komunikasi Anda.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/materi" className="rounded bg-[#FFDE70] px-4 py-2 text-sm font-bold text-[#173B64]">Mulai Belajar Sekarang</Link>
            <Link href="/register" className="rounded border border-white/40 px-4 py-2 text-sm font-bold text-white">Buat Akun</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
