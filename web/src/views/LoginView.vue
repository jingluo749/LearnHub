<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import logo from '@/assets/logo.svg'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const account = ref('')
const password = ref('')
const error = ref('')
const submitting = ref(false)

function goAfterLogin() {
  const redirect =
    typeof route.query.redirect === 'string' ? route.query.redirect : '/'
  router.push(redirect)
}

async function handleSubmit() {
  error.value = ''

  if (!account.value.trim()) {
    error.value = '请输入账号'
    return
  }
  if (password.value.length < 8) {
    error.value = '密码至少 8 位'
    return
  }

  submitting.value = true
  try {
    await auth.login(account.value, password.value)
    goAfterLogin()
  } catch (e) {
    error.value = e instanceof Error ? e.message : '登录失败'
  } finally {
    submitting.value = false
  }
}

async function handleDemo() {
  error.value = ''
  submitting.value = true
  try {
    await auth.loginAsDemo()
    goAfterLogin()
  } catch (e) {
    error.value = e instanceof Error ? e.message : '体验登录失败'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <section class="all">
    <!-- 左侧区域 -->
    <div class="left">
      <img :src="logo" alt="LearnHub" class="logo">
      <h2 class="brand-name">LearnHub</h2>

      <h2 class="slogan">把计划变成专注，把专注变成看得见的进步</h2>
      <span class="subtitle">安排待办，用番茄钟完成它，再看看时间花在了哪里</span>
    </div>

    <!-- 右侧区域 -->
    <div class="right">
      <div class="neirong">
        <form @submit.prevent="handleSubmit" class="denglu">
          <h1 class="login-title">登录</h1>
          <span class="login-tip">第一次来？直接用演示账号看看</span>
          <button type="button" :disabled="submitting" @click="handleDemo" class="login-btn demo-btn">一键体验</button>
          <span class="login-tip">不用注册，里面已经准备好了示例数据</span>
          <div class="zhuce">
            <div class="divider-line"></div>
            <p class="divider-text">或者使用自己的账号</p>
            <div class="divider-line"></div>
          </div>
          <input v-model="account" placeholder="账号" class="form-input" />
          <input type="password" v-model="password" placeholder="密码" class="form-input" />

          <p v-if="error" class="error-msg">{{ error }}</p>

          <button type="submit" :disabled="submitting" class="login-btn submit-btn">登录</button>
        </form>
      </div>
    </div>
  </section>


</template>

<style scoped>
.all {
  display: flex;
  min-height: 100vh;
  background-color: var(--bg);
}

.left {
  flex: 0 0 800px;
  width: 800px;
  padding: 56px 64px;
  color: var(--text);
  background-image:
    url('../assets/login-illustration.svg'),
    linear-gradient(160deg, var(--primary-wash) 0%, var(--bg) 58%, var(--side) 100%);
  background-repeat: no-repeat, no-repeat;
  background-position: center 43%, center;
  background-size: 560px auto, cover;
  display: grid;
  grid-template-columns: 36px 1fr;
  grid-template-rows: auto 1fr auto auto;
  column-gap: 10px;
}

.left .logo {
  grid-column: 1;
  grid-row: 1;
  align-self: center;
  width: 36px;
  height: 36px;
  margin: 0;
}

.left .brand-name {
  grid-column: 2;
  grid-row: 1;
  align-self: center;
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  line-height: 1;
}

.left .slogan {
  grid-column: 1 / -1;
  grid-row: 3;
  margin: 0;
  font-size: 30px;
  font-weight: 800;
  line-height: 1.35;
}

.left .subtitle {
  grid-column: 1 / -1;
  grid-row: 4;
  margin-top: 12px;
  color: var(--text-2);
  font-size: 16px;
  line-height: 1.6;
}

.right {
  flex: 1;
  min-width: 0;
  display: grid;
  place-items: center;
  padding: 48px 32px;
  background-color: var(--bg);
}

.neirong {
  width: 380px;
  max-width: 100%;
}

.denglu {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin: 0;
  color: var(--text);
}

.login-title {
  margin: 0;
  font-size: 26px;
  font-weight: 700;
  line-height: 1.3;
}

.login-tip {
  display: block;
  color: var(--text-2);
  font-size: 13px;
  line-height: 1.5;
}

.login-btn {
  width: 100%;
  height: 46px;
  border-radius: 9px;
  font-family: inherit;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s, border-color 0.2s, opacity 0.2s;
}

.demo-btn {
  border: 0;
  background-color: var(--button);
  color: var(--text);
}

.demo-btn:hover:not(:disabled) {
  background-color: var(--primary);
}

.submit-btn {
  border: 1px solid var(--line);
  background-color: var(--card-2);
  color: var(--text);
}

.submit-btn:hover:not(:disabled) {
  background-color: var(--primary-wash);
  border-color: var(--primary);
}

.login-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.form-input {
  width: 100%;
  height: 44px;
  padding: 0 14px;
  border: 1px solid var(--line);
  border-radius: 9px;
  outline: none;
  background-color: var(--card-2);
  color: var(--text);
  font-family: inherit;
  font-size: 14px;
  transition: border-color 0.2s;
}

.form-input::placeholder {
  color: var(--text-3);
}

.form-input:focus {
  border-color: var(--primary);
}

.zhuce {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 4px 0;
  color: var(--text-2);
  font-size: 12px;
}

.divider-line {
  flex: 1;
  height: 1px;
  background-color: var(--line);
}

.divider-text {
  margin: 0;
  white-space: nowrap;
}

.error-msg {
  margin: 0;
  color: var(--bad);
  font-size: 12px;
  line-height: 1.4;
}

.login-btn:focus-visible,
.form-input:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: 2px;
}

@media (max-width: 1180px) {
  .left {
    flex-basis: 50%;
    width: 50%;
    padding: 40px;
    background-size: 420px auto, cover;
  }

  .left .slogan {
    font-size: 24px;
  }
}

@media (max-width: 860px) {
  .left {
    display: none;
  }

  .right {
    padding: 32px 20px;
  }

  .neirong {
    width: min(380px, 100%);
  }
}
</style>