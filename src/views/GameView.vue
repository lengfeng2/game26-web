<template>
  <div class="game-view">
    <div class="game-canvas" ref="canvasContainer"></div>
    
    <div class="game-hud" v-if="store.currentScene === 'game'">
      <div class="hud-top">
        <div class="hud-left">
          <div class="stat-bar health-bar">
            <span class="stat-label">生命值</span>
            <div class="bar-container">
              <div class="bar-fill" :style="{ width: store.playerHealthPercent + '%' }"></div>
            </div>
            <span class="stat-value">{{ Math.floor(store.player.health) }} / {{ store.player.maxHealth }}</span>
          </div>
          <div class="stat-bar stamina-bar">
            <span class="stat-label">体力</span>
            <div class="bar-container">
              <div class="bar-fill" :style="{ width: store.playerStaminaPercent + '%' }"></div>
            </div>
            <span class="stat-value">{{ Math.floor(store.player.stamina) }} / {{ store.player.maxStamina }}</span>
          </div>
        </div>
        
        <div class="hud-right">
          <div class="level-info">
            <span class="chapter-name">{{ store.currentLevelData.name }}</span>
          </div>
          <div class="score-info">
            <span class="score-label">分数</span>
            <span class="score-value">{{ store.score }}</span>
          </div>
        </div>
      </div>
      
      <div class="hud-bottom">
        <div class="controls-hint">
          <span class="hint-item">A/D: 移动</span>
          <span class="hint-item">空格: 跳跃</span>
          <span class="hint-item">Shift: 潜行</span>
          <span class="hint-item">J: 飞镖</span>
          <span class="hint-item">鼠标左键: 钩索</span>
        </div>
      </div>
    </div>

    <div class="pause-overlay" v-if="store.isPaused && store.currentScene === 'game'">
      <div class="pause-menu">
        <h2 class="pause-title">游戏暂停</h2>
        <button class="pause-btn" @click="resumeGame">继续游戏</button>
        <button class="pause-btn" @click="restartLevel">重新开始</button>
        <button class="pause-btn" @click="goToMenu">返回主菜单</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useGameStore } from '@/stores/gameStore'
import { gameEngine } from '@/game/GameEngine'
import { inputManager } from '@/game/InputManager'

const canvasContainer = ref<HTMLElement | null>(null)
const router = useRouter()
const store = useGameStore()

const resumeGame = () => {
  store.togglePause()
}

const restartLevel = () => {
  store.resetLevel()
  store.togglePause()
}

const goToMenu = () => {
  gameEngine.stop()
  router.push('/')
}

const handleKeyDown = (e: KeyboardEvent) => {
  if (e.code === 'Escape' && store.currentScene === 'game') {
    store.togglePause()
  }
}

onMounted(() => {
  if (canvasContainer.value) {
    gameEngine.init(canvasContainer.value)
    gameEngine.start()
  }
  
  window.addEventListener('keydown', handleKeyDown)
})

onUnmounted(() => {
  gameEngine.stop()
  window.removeEventListener('keydown', handleKeyDown)
})

watch(() => store.currentScene, (newScene) => {
  if (newScene === 'gameover') {
    gameEngine.stop()
    router.push('/gameover')
  } else if (newScene === 'victory') {
    gameEngine.stop()
    router.push('/victory')
  }
})
</script>

<style scoped>
.game-view {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #000;
  position: relative;
}

.game-canvas {
  display: flex;
  justify-content: center;
  align-items: center;
}

.game-hud {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 20px;
}

.hud-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.hud-left {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.stat-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  background: rgba(0, 0, 0, 0.6);
  padding: 8px 16px;
  border-radius: 8px;
}

.stat-label {
  font-size: 0.9rem;
  font-weight: 600;
  min-width: 60px;
}

.health-bar .stat-label {
  color: #ff6b6b;
}

.stamina-bar .stat-label {
  color: #4ecdc4;
}

.bar-container {
  width: 150px;
  height: 12px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 6px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  border-radius: 6px;
  transition: width 0.2s ease;
}

.health-bar .bar-fill {
  background: linear-gradient(90deg, #ff6b6b, #ee5a5a);
}

.stamina-bar .bar-fill {
  background: linear-gradient(90deg, #4ecdc4, #44a08d);
}

.stat-value {
  font-size: 0.85rem;
  color: #ccc;
  min-width: 80px;
  text-align: right;
}

.hud-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 10px;
}

.level-info {
  background: rgba(0, 0, 0, 0.6);
  padding: 8px 16px;
  border-radius: 8px;
}

.chapter-name {
  font-size: 1rem;
  font-weight: 600;
  color: #ffd700;
}

.score-info {
  background: rgba(0, 0, 0, 0.6);
  padding: 8px 16px;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.score-label {
  font-size: 0.8rem;
  color: #888;
}

.score-value {
  font-size: 1.2rem;
  font-weight: bold;
  color: #fff;
}

.hud-bottom {
  display: flex;
  justify-content: center;
}

.controls-hint {
  background: rgba(0, 0, 0, 0.6);
  padding: 10px 24px;
  border-radius: 8px;
  display: flex;
  gap: 24px;
}

.hint-item {
  font-size: 0.85rem;
  color: #aaa;
}

.pause-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 100;
  pointer-events: auto;
}

.pause-menu {
  background: rgba(26, 26, 46, 0.95);
  border: 2px solid #4a4a6a;
  border-radius: 16px;
  padding: 40px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.pause-title {
  font-size: 2rem;
  color: #ff6b6b;
  margin: 0 0 10px 0;
}

.pause-btn {
  padding: 12px 48px;
  font-size: 1rem;
  font-weight: 600;
  border: 2px solid #4a4a6a;
  background: rgba(74, 74, 106, 0.5);
  color: #fff;
  cursor: pointer;
  transition: all 0.3s ease;
  min-width: 200px;
  border-radius: 8px;
}

.pause-btn:hover {
  background: rgba(255, 107, 107, 0.2);
  border-color: #ff6b6b;
  transform: translateY(-2px);
}
</style>
