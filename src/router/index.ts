import { createRouter, createWebHistory } from 'vue-router'
import EventsView from '@/layouts/EventsView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'view',
      component: EventsView,
    },
  ],
})

export default router
