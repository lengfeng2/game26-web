<template>
  <div class="chapter-view">
    <div class="content">
      <h1 class="title">章节选择</h1>
      
      <div class="chapters-grid">
        <div
          v-for="(level, index) in store.levels"
          :key="level.id"
          class="chapter-card"
          :class="{
            'locked': !level.isUnlocked,
            'completed': level.isCompleted
          }"
          @click="selectChapter(index)"
        >
          <div class="chapter-number">第 {{ level.id }} 章</div>
          <div class="chapter-name">{{ level.name }}</div>
          
          <div class="chapter-stars" v-if="level.isUnlocked">
            <span class="star" :class="{ filled: level.stars >= 1 }">★</span>
            <span class="star" :class="{ filled: level.stars >= 2 }">★</span>
            <span class="star" :class="{ filled: level.stars >= 3 }">★</span>
          </div>
          
          <div class="chapter-status" v-if="!level.isUnlocked">
            🔒 未解锁
          </div>
          <div class="chapter-status" v-else-if="level.isCompleted">
            ✓ 已完成
          </div>
          <div class="chapter-status" v-else>
            待挑战
          </div>
        </div>
      </div>

      <button class="back-btn" @click="goBack">
        ← 返回主菜单
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useGameStore } from '@/stores/gameStore'

const router = useRouter()
const store = useGameStore()

const selectChapter = (index: number) => {
  if (store.levels[index]?.isUnlocked) {
    store.selectLevel(index)
    router.push('/game')
  }
}

const goBack = () => {
  router.push('/')
}
</script>

<style scoped>
.chapter-view {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
  overflow-y: auto;
  padding: 40px 20px;
}

.content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 40px;
  max-width: 900px;
}

.title {
  font-size: 2.5rem;
  color: #ff6b6b;
  text-shadow: 0 0 20px rgba(255, 107, 107, 0.3);
  margin: 0;
}

.chapters-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  width: 100%;
}

.chapter-card {
  background: rgba(74, 74, 106, 0.3);
  border: 2px solid #4a4a6a;
  border-radius: 12px;
  padding: 24px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  min-height: 160px;
}

.chapter-card:hover:not(.locked) {
  background: rgba(255, 107, 107, 0.2);
  border-color: #ff6b6b;
  transform: translateY(-4px);
  box-shadow: 0 8px 30px rgba(255, 107, 107, 0.2);
}

.chapter-card.locked {
  opacity: 0.5;
  cursor: not-allowed;
}

.chapter-card.completed {
  border-color: #00ff88;
  background: rgba(0, 255, 136, 0.1);
}

.chapter-number {
  font-size: 0.9rem;
  color: #888;
  letter-spacing: 2px;
}

.chapter-name {
  font-size: 1.2rem;
  font-weight: 600;
  color: #fff;
  text-align: center;
}

.chapter-stars {
  display: flex;
  gap: 4px;
  font-size: 1.5rem;
}

.star {
  color: #333;
  transition: color 0.3s ease;
}

.star.filled {
  color: #ffd700;
  text-shadow: 0 0 10px rgba(255, 215, 0, 0.5);
}

.chapter-status {
  font-size: 0.85rem;
  color: #888;
  margin-top: auto;
}

.chapter-card.completed .chapter-status {
  color: #00ff88;
}

.back-btn {
  padding: 12px 32px;
  font-size: 1rem;
  border: 2px solid #4a4a6a;
  background: rgba(74, 74, 106, 0.3);
  color: #fff;
  cursor: pointer;
  transition: all 0.3s ease;
  border-radius: 8px;
}

.back-btn:hover {
  background: rgba(255, 107, 107, 0.2);
  border-color: #ff6b6b;
}

@media (max-width: 768px) {
  .chapters-grid {
    grid-template-columns: repeat(1, 1fr);
  }
}
</style>
