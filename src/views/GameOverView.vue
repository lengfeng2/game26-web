<template>
  <div class="gameover-view">
    <div class="content">
      <div class="icon-container">
        <span class="gameover-icon">💀</span>
      </div>
      
      <h1 class="title">游戏结束</h1>
      <p class="subtitle">忍者陨落了...</p>
      
      <div class="stats">
        <div class="stat-item">
          <span class="stat-label">当前章节</span>
          <span class="stat-value">{{ store.currentLevelData.name }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">获得分数</span>
          <span class="stat-value highlight">{{ store.score }}</span>
        </div>
      </div>

      <div class="menu-container">
        <button class="menu-btn primary" @click="retryLevel">
          <span class="btn-icon">🔄</span>
          重新挑战
        </button>
        <button class="menu-btn" @click="selectChapter">
          <span class="btn-icon">📚</span>
          章节选择
        </button>
        <button class="menu-btn" @click="goToMenu">
          <span class="btn-icon">🏠</span>
          返回主菜单
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useGameStore } from '@/stores/gameStore'

const router = useRouter()
const store = useGameStore()

const retryLevel = () => {
  store.resetLevel()
  router.push('/game')
}

const selectChapter = () => {
  router.push('/chapters')
}

const goToMenu = () => {
  router.push('/')
}
</script>

<style scoped>
.gameover-view {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #1a1a2e 0%, #1a0f0f 50%, #0f0a0a 100%);
}

.content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 30px;
}

.icon-container {
  margin-bottom: 10px;
}

.gameover-icon {
  font-size: 5rem;
  animation: shake 0.5s ease-in-out;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-10px); }
  75% { transform: translateX(10px); }
}

.title {
  font-size: 3rem;
  font-weight: bold;
  color: #ff4444;
  text-shadow: 0 0 20px rgba(255, 68, 68, 0.5),
               0 0 40px rgba(255, 68, 68, 0.3);
  margin: 0;
}

.subtitle {
  font-size: 1.2rem;
  color: #888;
  margin: 0;
}

.stats {
  background: rgba(0, 0, 0, 0.4);
  border: 1px solid #4a4a6a;
  border-radius: 12px;
  padding: 24px 48px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 300px;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 40px;
}

.stat-label {
  font-size: 1rem;
  color: #aaa;
}

.stat-value {
  font-size: 1.1rem;
  font-weight: 600;
  color: #fff;
}

.stat-value.highlight {
  color: #ffd700;
  font-size: 1.5rem;
}

.menu-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 20px;
}

.menu-btn {
  padding: 14px 48px;
  font-size: 1.1rem;
  font-weight: 600;
  border: 2px solid #4a4a6a;
  background: rgba(74, 74, 106, 0.3);
  color: #fff;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-width: 240px;
  border-radius: 8px;
}

.menu-btn:hover {
  background: rgba(255, 68, 68, 0.2);
  border-color: #ff4444;
  transform: translateY(-2px);
  box-shadow: 0 5px 20px rgba(255, 68, 68, 0.2);
}

.menu-btn.primary {
  background: linear-gradient(135deg, #ff4444 0%, #cc3333 100%);
  border-color: #ff4444;
}

.menu-btn.primary:hover {
  background: linear-gradient(135deg, #ff5555 0%, #ff4444 100%);
}

.btn-icon {
  font-size: 1.3rem;
}
</style>
