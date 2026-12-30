import { createApp } from 'vue'
import '@/styles/variables.css'
import './style.css'
import App from '@/App.vue'
import router from './router'
import { createPinia } from 'pinia'
import { ensureSeedData  } from './utils/seed'

ensureSeedData()
createApp(App).use(createPinia()).use(router).mount('#app')
