import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginView.vue')
    },
    {
      path: '/',
      component: () => import('@/layouts/AppLayout.vue'),
      meta: { requiresAuth: true },
      children: [
        { path: '', name: 'dashboard', component: () => import('@/views/DashboardView.vue') },
        { path: 'tasks', name: 'tasks', component: () => import('@/views/TasksView.vue') },
        { path: 'focus', name: 'focus', component: () => import('@/views/FocusView.vue') },
        { path: 'habits', name: 'habits', component: () => import('@/views/HabitsView.vue') },
        { path: 'review', name: 'review', component: () => import('@/views/ReviewView.vue') },
      ],
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

router.beforeEach((to) => {
   const auth = useAuthStore()

   if (to.meta.requiresAuth && !auth.isLoggedIn) {
    return {
      path: '/login',
      query: { redirect: to.fullPath },
    }
   }

   if (to.path === '/login' && auth.isLoggedIn) {
    return '/'
   }

   return true
})

export default router