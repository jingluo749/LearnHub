<script setup lang="ts">
import { RouterView } from 'vue-router'
import logo from '@/assets/logo.svg'
import {
  LayoutDashboard,
  ListTodo,
  Timer,
  CalendarCheck,
  ChartColumn,
  Search,
  Sun,
  Bell,
} from '@lucide/vue'
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'

const auth = useAuthStore()
const router = useRouter()

async function handleLogout() {
  await auth.logout()
  router.push('/login')
}
</script>

<template>
  <!-- 主体 -->
  <div class="layout">
    <!-- 侧边栏 -->
    <aside class="sidebar">
      <!-- 侧边栏头部 -->
      <div class="sd-title">
        <RouterLink to="/">
          <img :src="logo" alt="LearnHub" class="logo">
        </RouterLink>
        <div class="title-con">
          <h2>LearnHub</h2>
          <span>计划 专注 复盘</span>
        </div>
      </div>
      <!-- 侧边栏导航 -->
      <nav class="sd-nav">
        <div class="sd-nav-title"><span>每天用到</span></div>
        <ul>
          <li>
            <RouterLink to="/">
              <LayoutDashboard class="nav-icon" />
              <span>首页</span>
            </RouterLink>
          </li>
          <li>
            <RouterLink to="/tasks">
              <ListTodo class="nav-icon" />
              <span>待办</span>
            </RouterLink>
          </li>
          <li>
            <RouterLink to="/focus">
              <Timer class="nav-icon" />
              <span>专注</span>
            </RouterLink>
          </li>
          <li>
            <RouterLink to="/habits">
              <CalendarCheck class="nav-icon" />
              <span>打卡</span>
            </RouterLink>
          </li>
          <li>
            <RouterLink to="/review">
              <ChartColumn class="nav-icon" />
              <span>复盘</span>
            </RouterLink>
          </li>
        </ul>
      </nav>
      <!-- 更多 -->

      <!-- 管理 -->

    </aside>
    <!-- 顶部和内容区 -->
    <div class="right">
      <!-- 顶部 -->
      <header class="topbar">
        <!-- 搜索框 -->
        <div class="top-search">
          <div class="sch">
            <Search class="sch-icon" />
            <input type="text" placeholder="搜索待办、笔记、页面" class="sch-input" />
          </div>
          <div class="">
            <span>Ctrl K</span>
          </div>
        </div>
        <!-- 右侧功能区 -->
        <div class="top-func">
          <Sun class="sch-icon" />
          <Bell class="sch-icon" />
          <div class="touxiang"></div>
          <div>{{ auth.username || '演示账号' }}</div>
          <button type="button" @click="handleLogout">退出</button>
        </div>

      </header>
      <!-- 内容区 -->
      <main class="content">
        <RouterView />
      </main>
    </div>
  </div>
</template>


<style scoped>
/* 主体 */
.layout {
  display: flex;
  height: 100%;
  width: 100%;
}

/* 侧边栏 */
.sidebar {
  display: flex;
  flex-direction: column;
  width: 216px;
  border-right: 1px solid var(--line);
  padding: 18px 12px;
  background-color: var(--side);
  flex-shrink: 0;
}

/* 侧边栏头部 */
.sd-title {
  display: flex;
  height: 36px;
  align-items: center;
}

.logo {
  width: 36px;
  height: 36px;
  margin-right: 10px;
  vertical-align: middle;
}

.title-con {
  display: flex;
  flex-direction: column;
  justify-content: center;
  height: 36px;
}

.title-con h2 {
  font-size: 16px;
  font-weight: 900;
  margin: 0;
}

.title-con span {
  color: var(--text-2);
  font-size: 14px;
}

/* 侧边栏导航 */
.sd-nav {
  margin-top: 40px;
}

.sd-nav-title {
  color: var(--text-2);
  font-size: 12px;
  padding: 14px 12px 6px;
}

.sd-nav ul li a {
  display: flex;
  align-items: center;
  height: 40px;
  padding: 0 12px;
  border-radius: 9px;
  margin-bottom: 2px;
  color: var(--text-2);
}

.nav-icon {
  width: 18px;
  height: 18px;
  margin-right: 12px;
  flex-shrink: 0;
}

.sd-nav ul li span {
  color: inherit;
  font-size: 14px;
}

.sd-nav ul li a:hover,
.sd-nav ul li a.router-link-exact-active {
  background-color: var(--primary-wash);
  color: var(--primary);
}


/* 顶栏和内容区 */
.right {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  min-height: 0;
}

/* 顶栏 */
.topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 60px;
  padding: 0 24px;
  border-bottom: 1px solid var(--line);
  flex-shrink: 0;
}

.top-search {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 320px;
  height: 36px;
  border-radius: 9px;
  background-color: var(--card-2);
  padding: 0 12px;
}

.sch {
  display: flex;
  align-items: center;

}

.sch-icon {
  width: 18px;
  height: 18px;
  margin-right: 5px
}

.sch-input {
  width: 220px;
  height: 30px;
  background-color: var(--card-2);
  border: 0;
}

.top-func {
  display: flex;
  align-items: center;
  gap: 16px
}

.touxiang {
  width: 30px;
  height: 30px;
  border-radius: 15px;
  background-color: var(--card-2);
}

/* 内容区 */
.content {
  padding: 20px 24px;
  gap: 16px;
  flex: 1;
  overflow: auto;
}
</style>