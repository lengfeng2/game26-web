import { defineStore } from 'pinia'
import type { GameState, PlayerState, Shuriken, Level, Enemy } from '@/types'
import { GAME_CONSTANTS } from '@/game/constants'

const createLevelEnemies = (levelIndex: number): Enemy[] => {
  const level = GAME_CONSTANTS.LEVELS[levelIndex]
  return level.enemies.map((e, i) => ({
    id: `enemy-${levelIndex}-${i}`,
    position: { x: e.x, y: e.y },
    health: GAME_CONSTANTS.ENEMY.HEALTH,
    maxHealth: GAME_CONSTANTS.ENEMY.HEALTH,
    patrolPath: e.patrol.map(p => ({ ...p })),
    currentPathIndex: 0,
    speed: GAME_CONSTANTS.ENEMY.SPEED,
    isAlert: false,
    direction: 'right' as const
  }))
}

const createInitialLevels = (): Level[] => {
  return GAME_CONSTANTS.LEVELS.map((level, index) => ({
    id: level.id,
    name: level.name,
    platforms: level.platforms.map((p, i) => ({
      id: `platform-${index}-${i}`,
      position: { x: p.x, y: p.y },
      width: p.width,
      height: p.height,
      type: p.type,
      moveDirection: p.moveDirection ? { ...p.moveDirection } : undefined,
      moveSpeed: p.moveSpeed,
      moveRange: p.moveRange
    })),
    enemies: createLevelEnemies(index),
    traps: level.traps.map((t, i) => ({
      id: `trap-${index}-${i}`,
      position: { x: t.x, y: t.y },
      width: t.width,
      height: t.height,
      type: t.type,
      isActive: true,
      damage: t.damage
    })),
    grapplePoints: level.grapplePoints.map(p => ({ ...p })),
    playerStart: { ...level.playerStart },
    exitPosition: { ...level.exitPosition },
    isUnlocked: index === 0,
    isCompleted: false,
    stars: 0
  }))
}

const createInitialPlayerState = (startPosition: { x: number; y: number }): PlayerState => ({
  position: { ...startPosition },
  velocity: { x: 0, y: 0 },
  health: GAME_CONSTANTS.PLAYER.MAX_HEALTH,
  maxHealth: GAME_CONSTANTS.PLAYER.MAX_HEALTH,
  stamina: GAME_CONSTANTS.PLAYER.MAX_STAMINA,
  maxStamina: GAME_CONSTANTS.PLAYER.MAX_STAMINA,
  isGrounded: false,
  isSneaking: false,
  isSwinging: false,
  facing: 'right'
})

export const useGameStore = defineStore('game', {
  state: (): GameState => ({
    currentScene: 'start',
    currentLevel: 0,
    isPaused: false,
    player: createInitialPlayerState(GAME_CONSTANTS.LEVELS[0].playerStart),
    shurikens: [],
    grappleHook: {
      isActive: false,
      startPoint: { x: 0, y: 0 },
      endPoint: { x: 0, y: 0 },
      targetPoint: { x: 0, y: 0 },
      length: 0,
      angle: 0,
      angularVelocity: 0
    },
    levels: createInitialLevels(),
    score: 0,
    collectibles: 0
  }),

  getters: {
    currentLevelData: (state) => state.levels[state.currentLevel],
    hasNextLevel: (state) => state.currentLevel < state.levels.length - 1,
    playerHealthPercent: (state) => (state.player.health / state.player.maxHealth) * 100,
    playerStaminaPercent: (state) => (state.player.stamina / state.player.maxStamina) * 100
  },

  actions: {
    setScene(scene: GameState['currentScene']) {
      this.currentScene = scene
    },

    selectLevel(levelIndex: number) {
      if (this.levels[levelIndex]?.isUnlocked) {
        this.currentLevel = levelIndex
        this.resetLevel()
        this.setScene('game')
      }
    },

    resetLevel() {
      const level = this.levels[this.currentLevel]
      this.player = createInitialPlayerState(level.playerStart)
      this.shurikens = []
      this.grappleHook = {
        isActive: false,
        startPoint: { x: 0, y: 0 },
        endPoint: { x: 0, y: 0 },
        targetPoint: { x: 0, y: 0 },
        length: 0,
        angle: 0,
        angularVelocity: 0
      }
      this.levels[this.currentLevel].enemies = createLevelEnemies(this.currentLevel)
    },

    togglePause() {
      this.isPaused = !this.isPaused
    },

    updatePlayerHealth(delta: number) {
      this.player.health = Math.max(0, Math.min(this.player.maxHealth, this.player.health + delta))
    },

    updatePlayerStamina(delta: number) {
      this.player.stamina = Math.max(0, Math.min(this.player.maxStamina, this.player.stamina + delta))
    },

    updatePlayerPosition(position: { x: number; y: number }) {
      this.player.position = { ...position }
    },

    updatePlayerVelocity(velocity: { x: number; y: number }) {
      this.player.velocity = { ...velocity }
    },

    setPlayerGrounded(grounded: boolean) {
      this.player.isGrounded = grounded
    },

    setPlayerSneaking(sneaking: boolean) {
      this.player.isSneaking = sneaking
    },

    setPlayerSwinging(swinging: boolean) {
      this.player.isSwinging = swinging
    },

    setPlayerFacing(facing: 'left' | 'right') {
      this.player.facing = facing
    },

    addShuriken(shuriken: Shuriken) {
      this.shurikens.push(shuriken)
    },

    removeShuriken(id: string) {
      const index = this.shurikens.findIndex(s => s.id === id)
      if (index !== -1) {
        this.shurikens.splice(index, 1)
      }
    },

    updateShurikenPosition(id: string, position: { x: number; y: number }) {
      const shuriken = this.shurikens.find(s => s.id === id)
      if (shuriken) {
        shuriken.position = { ...position }
      }
    },

    setGrappleHookActive(active: boolean) {
      this.grappleHook.isActive = active
    },

    setGrappleHookTarget(point: { x: number; y: number }) {
      this.grappleHook.targetPoint = { ...point }
      this.grappleHook.startPoint = {
        x: this.player.position.x + GAME_CONSTANTS.PLAYER.WIDTH / 2,
        y: this.player.position.y
      }
    },

    updateGrappleHook(angle: number, length: number) {
      this.grappleHook.angle = angle
      this.grappleHook.length = length
    },

    damageEnemy(enemyId: string, damage: number) {
      const level = this.levels[this.currentLevel]
      const enemy = level.enemies.find(e => e.id === enemyId)
      if (enemy) {
        enemy.health -= damage
        if (enemy.health <= 0) {
          const index = level.enemies.findIndex(e => e.id === enemyId)
          if (index !== -1) {
            level.enemies.splice(index, 1)
            this.score += 100
          }
        }
      }
    },

    completeLevel(stars: number) {
      this.levels[this.currentLevel].isCompleted = true
      this.levels[this.currentLevel].stars = Math.max(this.levels[this.currentLevel].stars, stars)
      
      if (this.currentLevel < this.levels.length - 1) {
        this.levels[this.currentLevel + 1].isUnlocked = true
      }
    },

    gameOver() {
      this.setScene('gameover')
    },

    victory() {
      this.setScene('victory')
    },

    addScore(points: number) {
      this.score += points
    }
  }
})
