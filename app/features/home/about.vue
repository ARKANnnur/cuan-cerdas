<script setup lang="ts">
import gsap from 'gsap';
import { onMounted, ref, onUnmounted } from 'vue';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const boxRef = ref<HTMLElement | null>(null);
const containerRef = ref<HTMLElement | null>(null);
let tl: gsap.core.Timeline | null = null;

const cardSteps = [
  {
    classes: 'bg-light-200 box-shadow-left',
    content: `
      <span class="text-dark-100 font-semibold font-headline">CUAN CERDAS</span>
      hadir untuk meningkatkan literasi keungan pribadi masyarakat
       <img src="/images/toon-1.png" alt="toon-1" class="absolute -right-20 -top-20 size-32 z-0" />
    `,
  },
  {
    classes: 'bg-secondary-200 box-shadow-right',
    content: `
      <p>
        <span class="text-dark-100 font-semibold font-headline">
          konten yang mudah dipahami </span
        >kami mengajak kamu belajar mengelola anggaran, berinvestasi dengan
        bijak, dan merencanakan keuangan untuk masa depan yang lebih baik.
      </p>
      <img src="/images/toon-2.png" alt="toon-2" class="absolute -left-20 -top-20 size-32 z-0" />
    `,
  },
  {
    classes: 'bg-accent-200 box-shadow-left',
    content: `
      <p>
        <span class="text-dark-100 font-semibold font-headline">MEMBERDAYAKAN</span>
        setiap individu dengan pengetahuan keuangan untuk meraih financial freedom.
      </p>
      <img src="/images/toon-3.png" alt="toon-3" class="absolute -right-20 -bottom-20 size-32 z-0" />
    `,
  },
  {
    classes: 'bg-secondary-200 box-shadow-left',
    content: `
      <p class="font-semibold font-body">
        Konten edukasi tentang anggaran, investasi, dan pengelolaan keuangan,
        plus tools interaktif seperti kalkulator dan kuis.
      </p>
      <img src="/images/toon-1.png" alt="toon-1" class="absolute -right-20 bottom-20 size-32 z-0" />
    `,
  },
  {
    classes: 'bg-light-200 box-shadow-right',
    content: `
      <p>
        <span class="text-dark-100 font-semibold font-headline"> Pemula </span>
        hingga mahir, dari
        <span class="text-dark-100 font-semibold font-headline">Anak Kos</span>
        hingga
        <span class="text-dark-100 font-semibold font-headline">
          Profesional </span
        >, semua bisa belajar di sini!
      </p>
      <img src="/images/toon-2.png" alt="toon-2" class="absolute -right-20 -top-20 size-32 z-0" />
    `,
  },
];

const createAnimation = () => {
  // Bersihkan animasi sebelumnya jika ada
  if (tl) {
    tl.kill();
  }

  // Dapatkan dimensi container dan box
  const container = containerRef.value;
  const box = boxRef.value;

  if (!container || !box) return;

  const containerRect = container.getBoundingClientRect();
  const boxRect = box.getBoundingClientRect();

  // Hitung area yang tersedia untuk animasi (kurangi padding dan ukuran box)
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  // Padding dalam pixel (2% dan 5%)
  const paddingPercent = vw >= 640 ? 5 : 2; // sm breakpoint = 640px
  const paddingPx = (vw * paddingPercent) / 100;

  // Area yang bisa digunakan untuk animasi
  const availableWidth = containerRect.width - paddingPx * 2 - boxRect.width;
  const availableHeight = vh * 1.5; // Tinggi scroll area

  // Batasi gerakan agar tidak keluar container
  const maxMoveX = availableWidth;
  const maxMoveY = availableHeight / 4;

  tl = gsap.timeline({
    scrollTrigger: {
      trigger: containerRef.value,
      start: 'top center',
      end: 'bottom center',
      scrub: 1,
      markers: true,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const progress = self.progress;
        // tentukan step sesuai progress
        const stepIndex = Math.min(
          Math.floor(progress * (cardSteps.length - 1)),
          cardSteps.length - 1
        );
        const step = cardSteps[stepIndex];
        if (boxRef.value && step) {
          boxRef.value.className =
            'text-2xl p-2 sm:p-5 w-full sm:w-1/2 border-4 border-dark-100 ' +
            step.classes;
          boxRef.value.innerHTML = step.content;
        }
      },
    },
  });

  // Zigzag path tetap kamu bikin kayak biasa
  tl.to(boxRef.value, {
    x: maxMoveX,
    y: maxMoveY,
    keyframes: [
      { scale: 1.2, rotate: -10, duration: 0.5 },
      { scale: 1, rotate: 0, duration: 0.5 },
    ],
    duration: 1,
  })
    .to(boxRef.value, {
      x: 0,
      y: maxMoveY * 2,
      keyframes: [
        { scale: 1.2, rotate: 10, duration: 0.5 },
        { scale: 1, rotate: 0, duration: 0.5 },
      ],
      duration: 1,
    })
    .to(boxRef.value, {
      x: maxMoveX,
      y: maxMoveY * 3,
      keyframes: [
        { scale: 1.2, rotate: -10, duration: 0.5 },
        { scale: 1, rotate: 0, duration: 0.5 },
      ],
      duration: 1,
    })
    .to(boxRef.value, {
      x: 0,
      y: maxMoveY * 4,
      keyframes: [
        { scale: 1.2, rotate: 10, duration: 0.5 },
        { scale: 1, rotate: 0, duration: 0.5 },
      ],
      duration: 1,
    });
};

onMounted(() => {
  // Tunggu sebentar untuk memastikan DOM sudah ter-render
  setTimeout(createAnimation, 100);

  // Listener untuk resize
  const handleResize = () => {
    setTimeout(() => {
      ScrollTrigger.refresh();
      createAnimation();
    }, 100);
  };

  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
  if (tl) {
    tl.kill();
  }
  ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
});

function handleResize(this: Window, ev: UIEvent) {
  throw new Error('Function not implemented.');
}
</script>

<template>
  <section
    ref="containerRef"
    class="h-[200dvh] w-full p-[2%] sm:p-[5%] flex flex-col text-dark-100 gap-y-5 relative"
  >
    <div
      ref="boxRef"
      class="text-2xl p-2 sm:p-5 w-full sm:w-1/2 bg-light-200 border-4 border-dark-100 box-shadow-left relative z-10"
    >
      <span class="text-dark-100 font-semibold font-headline">CUAN CERDAS</span>
      hadir untuk meningkatkan literasi keungan pribadi masyarakat
      <img
        src="/images/toon-1.png"
        alt="toon-1"
        class="absolute -right-20 -top-20 size-32 z-0"
      />
    </div>
    <img src="/images/progres.svg" class="absolute top-0 left-0 inste-0 -z-10"></img>
  </section>
</template>
