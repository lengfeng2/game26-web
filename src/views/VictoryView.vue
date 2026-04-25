<template>
  <div class="victory-view">
    <div class="content">
      <div class="icon-container">
        <span class="victory-icon">🏆</span>
      </div>
      
      <h1 class="title">关卡通关！</h1>
      <p class="subtitle">忍者成功完成了挑战</p>
      
      <div class="stars-container">
        <span 
          class="star" 
          :class="{ filled: currentStars >= 1, half: currentStars >= 0.5 && currentStars < 1 }"
        >★</span>
        <span 
          class="star" 
          :class="{ filled: currentStars >= 2, half: currentStars >= 1.5 && currentStars < 2 }"
        >★</span>
        <span 
          class="star" 
          :class="{ filled: currentStars >= 3, half: currentStars >= 2.5 && currentStars < 3 }"
        >★</span>
      </div>
      
      <div class="stats">
        <div class="stat-item">
          <span class="stat-label">完成章节</span>
          <span class="stat-value">{{ store.currentLevelData.name }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">剩余生命值</span>
          <span class="stat-value health">{{ Math.floor(store.player.health) }}%</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">获得分数</span>
          <span class="stat-value highlight">{{ store.score }}</span>
        </div>
      </div>

      <div class="menu-container">
        <button class="menu-btn primary" v-if="store.hasNextLevel" @click="nextLevel">
          <span class="btn-icon">➡️</span>
          下一关
        </button>
        <button class="menu-btn" @click="retryLevel">
          <span class="btn-icon">🔄</span>
          再玩一次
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
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useGameStore } from '@/stores/gameStore'

const router = useRouter()
const store = useGameStore()

const currentStars = computed(() => {
  return store.currentLevelData.stars
})

const nextLevel = () => {
  if (store.hasNextLevel) {
    store.selectLevel(store.currentLevel + 1)
    router.push('/game')
  }
}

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
.victory-view {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #0a1a0a 0%, #0f340f 50%, #1a4a1a 100%);
}

.content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 25px;
}

.icon-container {
  margin-bottom: 10px;
}

.victory-icon {
  font-size: 5rem;
  animation: bounce 1s ease-in-out infinite;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-20px); }
}

.title {
  font-size: 3rem;
  font-weight: bold;
  color: #00ff88;
  text-shadow: 0 0 20px rgba(0, 255, 136, 0.5),
               0 0 40px rgba(0, 255, 136, 0.3);
  margin: 0;
}

.subtitle {
  font-size: 1.2rem;
  color: #88aa88;
  margin: 0;
}

.stars-container {
  display: flex;
  gap: 10px;
  margin: 10px 0;
}

.star {
  font-size: 4rem;
  color: #333;
  text-shadow: none;
  transition: all 0.3s ease;
}

.star.half {
  color: #665500;
}

.star.filled {
  color: #ffd700;
  text-shadow: 0 0 20px rgba(255, 215, 0, 0.8);
  animation: twinkle 1s ease-in-out infinite;
  animation-delay: var(--delay, 0s);
}

.star:nth-child(1).filled { --delay: 0s; }
.star:nth-child(2).filled { --delay: 0.2s; }
.star:nth-child(3).filled { --delay: 0.4s; }

@keyframes twinkle {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.1); opacity: 0.8; }
}

.stats {
  background: rgba(0, 0, 0, 0.4);
  border: 1px solid #00aa55;
  border-radius: 12px;
  padding: 24px 48px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 320px;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 40px;
}

.stat-label {
  font-size: 1rem;
  color: #88aa88;
}

.stat-value {
  font-size: 1.1rem;
  font-weight: 600;
  color: #fff;
}

.stat-value.health {
  color: #4ecdc4;
}

.stat-value.highlight {
  color: #ffd700;
  font-size: 1.5rem;
}

.menu-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 10px;
}

.menu-btn {
  padding: 14px 48px;
  font-size: 1.1rem;
  font-weight: 600;
  border: 2px solid #00aa55;
  background: rgba(0, 170, 85, 0.2);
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
  background: rgba(0, 255, 136, 0.2);
  border-color: #00ff88;
  transform: translateY(-2px);
  box-shadow: 0 5px 20px rgba(0, 255, 136, 0.2);
}

.menu-btn.primary {
  background: linear-gradient(135deg, #00aa55 0%, #00cc66 100%);
  border-color: #00aa55;
}

.menu-btn.primary:hover {
  background: linear-gradient(135deg, #00cc66 0%, #00ff88 100%);
}

.btn-icon {
  font-size: 1.3rem;
}
</style>
