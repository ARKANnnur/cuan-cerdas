<script setup lang="ts">
import { gsap } from 'gsap';

const box = ref(null);

onMounted(() => {
  gsap.to(box.value, { opacity: 1, duration: 1, ease: 'power2.out' });
});
</script>

<template>
  <section class="relative min-h-dvh">
    <div class="pl-[2%] sm:pl-[5%] h-dvh flex justify-between gap-x-10">
      <div
        class="flex flex-col justify-between h-full font-headline w-full sm:py-[2%]"
      >
        <div class="relative">
          <p class="text-2xl underline underline-offset-4 text-dark-100">CS</p>
          <h2 class="text-2xl text-primary-100 flex flex-col mt-10 mb-8">
            <span>TINGKATKAN LITERASI KEUANGANMU</span>
            <span>UNTUK MASA DEPAN YANG LEBIH BAIK</span>
          </h2>
          <h1 class="flex flex-col text-[10rem] leading-none text-dark-100">
            <span class="title-shadow">CUAN</span
            ><span class="title-shadow">CERDAS</span>
          </h1>
          <div
            ref="box"
            class="bg-coin -z-10 absolute bottom-0 right-0 h-[80%] translate-y-10 -translate-x-10 w-[60%] bg-light-200 border-2 border-dark-100 opacity-0"
          ></div>
        </div>
        <div class="flex justify-between text-primary-200">
          <p>KELOLA ANGGARAN</p>
          <p>INVESTASI CERDAS</p>
          <p>FINANCIAL FREEDOM</p>
        </div>
      </div>
      <div class="w-[5%] sm:mb-[2%]">
        <nav class="navbar-shadow w-full h-full">
          <ul
            class="flex flex-col h-full py-12 justify-between items-center font-body"
          >
            <li>
              <a
                href="#"
                class="[writing-mode:vertical-rl] antialiased text-lg font-semibold tracking-widest"
                >ABOUT</a
              >
            </li>
            <li>
              <a
                href="#"
                class="[writing-mode:vertical-rl] antialiased text-lg font-semibold tracking-widest"
                >TOPICS</a
              >
            </li>
            <li>
              <a
                href="#"
                class="[writing-mode:vertical-rl] antialiased text-lg font-semibold tracking-widest"
                >BLOG</a
              >
            </li>
            <li>
              <a
                href="#"
                class="[writing-mode:vertical-rl] antialiased text-lg font-semibold tracking-widest"
                >CONTACT</a
              >
            </li>
          </ul>
        </nav>
      </div>
    </div>
    <div
      class="absolute top-0 right-0 h-dvh max-w-dvw w-dvw bg-transparent z-[10]"
    >
      <ClientOnly>
        <Coin />
      </ClientOnly>
    </div>
  </section>
</template>
