<template>
  <div class="start-view">
    <div class="content">
      <div class="title-container">
        <h1 class="main-title">忍者冒险</h1>
        <p class="subtitle">NINJA ADVENTURE</p>
      </div>
      
      <div class="menu-container">
        <button class="menu-btn primary" @click="startGame">
          <span class="btn-icon">🎮</span>
          开始游戏
        </button>
        <button class="menu-btn" @click="goToChapters">
          <span class="btn-icon">📚</span>
          章节选择
        </button>
      </div>

      <div class="controls-info">
        <h3 class="controls-title">操作说明</h3>
        <div class="controls-grid">
          <div class="control-item">
            <span class="key">A / D</span>
            <span class="desc">左右移动</span>
          </div>
          <div class="control-item">
            <span class="key">空格</span>
            <span class="desc">跳跃</span>
          </div>
          <div class="control-item">
            <span class="key">Shift</span>
            <span class="desc">潜行</span>
          </div>
          <div class="control-item">
            <span class="key">J</span>
            <span class="desc">投掷飞镖</span>
          </div>
          <div class="control-item">
            <span class="key">鼠标左键</span>
            <span class="desc">发射钩索</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useGameStore } from '@/stores/gameStore'

const router = useRouter()
const store = useGameStore()

const startGame = () => {
  store.selectLevel(0)
  router.push('/game')
}

const goToChapters = () => {
  router.push('/chapters')
}
</script>

<style scoped>
.start-view {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
  position: relative;
  overflow: hidden;
}

.start-view::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(255, 107, 107, 0.1) 0%, transparent 50%);
  animation: pulse 8s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); opacity: 0.5; }
  50% { transform: scale(1.1); opacity: 0.8; }
}

.content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 40px;
}

.title-container {
  text-align: center;
}

.main-title {
  font-size: 4rem;
  font-weight: bold;
  color: #ff6b6b;
  text-shadow: 0 0 20px rgba(255, 107, 107, 0.5),
               0 0 40px rgba(255, 107, 107, 0.3);
  margin: 0;
  letter-spacing: 8px;
}

.subtitle {
  font-size: 1.2rem;
  color: #888;
  margin: 10px 0 0 0;
  letter-spacing: 4px;
}

.menu-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.menu-btn {
  padding: 16px 48px;
  font-size: 1.2rem;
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
  min-width: 250px;
}

.menu-btn:hover {
  background: rgba(255, 107, 107, 0.2);
  border-color: #ff6b6b;
  transform: translateY(-2px);
  box-shadow: 0 5px 20px rgba(255, 107, 107, 0.3);
}

.menu-btn.primary {
  background: linear-gradient(135deg, #ff6b6b 0%, #ee5a5a 100%);
  border-color: #ff6b6b;
}

.menu-btn.primary:hover {
  background: linear-gradient(135deg, #ff7a7a 0%, #ff6b6b 100%);
}

.btn-icon {
  font-size: 1.5rem;
}

.controls-info {
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid #4a4a6a;
  padding: 24px 32px;
  border-radius: 8px;
  max-width: 500px;
}

.controls-title {
  color: #ff6b6b;
  font-size: 1rem;
  margin: 0 0 16px 0;
  text-align: center;
  letter-spacing: 2px;
}

.controls-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.control-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.key {
  background: #2a2a4a;
  border: 1px solid #4a4a6a;
  padding: 4px 12px;
  border-radius: 4px;
  font-family: monospace;
  font-size: 0.9rem;
  color: #fff;
  min-width: 80px;
  text-align: center;
}

.desc {
  color: #aaa;
  font-size: 0.9rem;
}
</style>
