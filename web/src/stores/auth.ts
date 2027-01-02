import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { load, save, remove } from '@/api/storage'
import { ensureSeedData } from '@/utils/seed'



export const useAuthStore = defineStore('auth', () => {
  const TOKEN_KEY = 'token'
  const USERNAME_KEY = 'username'

  const token = ref<string | null>(load<string | null>(TOKEN_KEY, null))
  const username = ref<string>(load(USERNAME_KEY, ''))
  const isLoggedIn = computed(() => token.value !== null)

  const delay = (ms = 300) => new Promise<void>((resolve) => setTimeout(resolve, ms))

  async function login(account: string, password: string) {
    await delay()
    const name = account.trim()
    if (!name) {
      throw new Error('用户名不能为空')
    }
    if (!password) {
      throw new Error('密码不能为空')
    }
    try {
      token.value = 'fake-token-' + Date.now()
      username.value = name
      save(TOKEN_KEY, token.value)
      save(USERNAME_KEY, username.value)
      return '创建成功'
    } catch {
      throw new Error('创建失败')
    }

  }
  
  async function loginAsDemo() {
    await delay()
    try {
      ensureSeedData()
      token.value = 'seed'
      username.value = '演示账户'
      save(TOKEN_KEY, token.value)
      save(USERNAME_KEY, username.value)
    } catch {
      throw new Error('体验登陆失败')
    }
  }

  async function logout() {
    await delay()
    try {
      token.value = null
      username.value = ''
      remove(TOKEN_KEY)
      remove(USERNAME_KEY)
    } catch {
      throw new Error('登出失败')
    }
  }
  
  return { token, username, isLoggedIn, login, loginAsDemo, logout}
})

