import { createRouter, createWebHistory } from 'vue-router'
import ViewPanel from '@/views/ViewPanel.vue'
import EditPanel from '@/views/EditPanel.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'view',
      component: ViewPanel,
    },
    {
      path: '/edit',
      name: 'edit',
      component: EditPanel,
    },
  ],
})

export default router
