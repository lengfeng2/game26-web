export interface Vector2 {
  x: number
  y: number
}

export interface Rectangle {
  x: number
  y: number
  width: number
  height: number
}

export interface PlayerState {
  position: Vector2
  velocity: Vector2
  health: number
  maxHealth: number
  stamina: number
  maxStamina: number
  isGrounded: boolean
  isSneaking: boolean
  isSwinging: boolean
  facing: 'left' | 'right'
}

export interface Platform {
  id: string
  position: Vector2
  width: number
  height: number
  type: 'normal' | 'moving' | 'breakable'
  moveDirection?: Vector2
  moveSpeed?: number
  moveRange?: number
}

export interface Enemy {
  id: string
  position: Vector2
  health: number
  maxHealth: number
  patrolPath: Vector2[]
  currentPathIndex: number
  speed: number
  isAlert: boolean
  direction: 'left' | 'right'
}

export interface Trap {
  id: string
  position: Vector2
  width: number
  height: number
  type: 'spike' | 'fire' | 'laser'
  isActive: boolean
  damage: number
}

export interface Shuriken {
  id: string
  position: Vector2
  velocity: Vector2
  isActive: boolean
}

export interface GrappleHook {
  isActive: boolean
  startPoint: Vector2
  endPoint: Vector2
  targetPoint: Vector2
  length: number
  angle: number
  angularVelocity: number
}

export interface Level {
  id: number
  name: string
  platforms: Platform[]
  enemies: Enemy[]
  traps: Trap[]
  grapplePoints: Vector2[]
  playerStart: Vector2
  exitPosition: Vector2
  isUnlocked: boolean
  isCompleted: boolean
  stars: number
}

export interface GameState {
  currentScene: 'start' | 'chapter-select' | 'game' | 'gameover' | 'victory'
  currentLevel: number
  isPaused: boolean
  player: PlayerState
  shurikens: Shuriken[]
  grappleHook: GrappleHook
  levels: Level[]
  score: number
  collectibles: number
}
