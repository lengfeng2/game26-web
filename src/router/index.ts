import { createRouter, createWebHistory } from 'vue-router'
import { useGameStore } from '@/stores/gameStore'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'Start',
      component: () => import('@/views/StartView.vue'),
      beforeEnter: () => {
        const store = useGameStore()
        store.setScene('start')
        return true
      }
    },
    {
      path: '/chapters',
      name: 'ChapterSelect',
      component: () => import('@/views/ChapterSelectView.vue'),
      beforeEnter: () => {
        const store = useGameStore()
        store.setScene('chapter-select')
        return true
      }
    },
    {
      path: '/game',
      name: 'Game',
      component: () => import('@/views/GameView.vue'),
      beforeEnter: () => {
        const store = useGameStore()
        store.setScene('game')
        return true
      }
    },
    {
      path: '/gameover',
      name: 'GameOver',
      component: () => import('@/views/GameOverView.vue'),
      beforeEnter: () => {
        const store = useGameStore()
        store.setScene('gameover')
        return true
      }
    },
    {
      path: '/victory',
      name: 'Victory',
      component: () => import('@/views/VictoryView.vue'),
      beforeEnter: () => {
        const store = useGameStore()
        store.setScene('victory')
        return true
      }
    }
  ]
})

export default router
