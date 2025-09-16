import { createRouter, createWebHistory, createMemoryHistory } from 'vue-router'

const history = import.meta.client
  ? createWebHistory()
  : createMemoryHistory()

export default createRouter({
  history,
  routes: [
    { path: '/', component: () => import('~/pages/index.vue') },
    { path: '/finance', component: () => import('~/pages/finance/index.vue') },
    { path: '/experimental', component: () => import('~/pages/experimental/index.vue') },
  ],
})
