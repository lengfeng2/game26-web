import * as PIXI from 'pixi.js'
import { useGameStore } from '@/stores/gameStore'
import { GAME_CONSTANTS } from '@/game/constants'
import { inputManager } from '@/game/InputManager'
import { Physics } from '@/game/Physics'
import type { PlayerState, Shuriken, Enemy, Trap, Platform, Vector2 } from '@/types'

class GameEngine {
  private app: PIXI.Application | null = null
  private store: ReturnType<typeof useGameStore> | null = null
  private gameContainer: PIXI.Container | null = null
  private playerSprite: PIXI.Container | null = null
  private shurikenSprites: Map<string, PIXI.Graphics> = new Map()
  private enemySprites: Map<string, PIXI.Container> = new Map()
  private platformSprites: Map<string, PIXI.Graphics> = new Map()
  private trapSprites: Map<string, PIXI.Graphics> = new Map()
  private grappleLine: PIXI.Graphics | null = null
  private grapplePointSprites: PIXI.Graphics[] = []
  private exitSprite: PIXI.Graphics | null = null
  private isRunning: boolean = false
  private lastTime: number = 0
  private playerBody: PIXI.Graphics | null = null
  private playerHead: PIXI.Graphics | null = null

  init(container: HTMLElement) {
    this.app = new PIXI.Application({
      width: GAME_CONSTANTS.CANVAS_WIDTH,
      height: GAME_CONSTANTS.CANVAS_HEIGHT,
      backgroundColor: 0x1a1a2e,
      antialias: true
    })

    container.appendChild(this.app.view as HTMLCanvasElement)
    this.gameContainer = new PIXI.Container()
    this.app.stage.addChild(this.gameContainer)

    this.store = useGameStore()
    inputManager.init()
    inputManager.update()
  }

  start() {
    if (this.isRunning) return
    this.isRunning = true
    this.lastTime = performance.now()
    inputManager.update()
    this.render()
    this.gameLoop()
  }

  stop() {
    this.isRunning = false
  }

  private render() {
    if (!this.app || !this.gameContainer || !this.store) return

    const level = this.store.currentLevelData

    this.gameContainer.removeChildren()
    this.shurikenSprites.clear()
    this.enemySprites.clear()
    this.platformSprites.clear()
    this.trapSprites.clear()
    this.grapplePointSprites = []

    const background = new PIXI.Graphics()
    background.beginFill(0x0f0f1a)
    background.drawRect(0, 0, GAME_CONSTANTS.CANVAS_WIDTH, GAME_CONSTANTS.CANVAS_HEIGHT)
    background.endFill()
    this.gameContainer.addChild(background)

    this.renderPlatforms(level.platforms)
    this.renderTraps(level.traps)
    this.renderGrapplePoints(level.grapplePoints)
    this.renderExit(level.exitPosition)
    this.renderEnemies(level.enemies)
    this.renderPlayer()
    this.renderShurikens(this.store.shurikens)
    this.renderGrappleHook()
  }

  private renderPlatforms(platforms: Platform[]) {
    if (!this.gameContainer) return

    platforms.forEach((platform) => {
      const sprite = new PIXI.Graphics()
      
      let color = 0x3a3a5a
      if (platform.type === 'moving') {
        color = 0x5a7a5a
      } else if (platform.type === 'breakable') {
        color = 0x7a5a5a
      }

      sprite.beginFill(color)
      sprite.drawRect(0, 0, platform.width, platform.height)
      sprite.endFill()

      sprite.lineStyle(2, 0x6a6a8a)
      sprite.drawRect(0, 0, platform.width, platform.height)

      sprite.x = platform.position.x
      sprite.y = platform.position.y

      this.gameContainer!.addChild(sprite)
      this.platformSprites.set(platform.id, sprite)
    })
  }

  private renderTraps(traps: Trap[]) {
    if (!this.gameContainer) return

    traps.forEach((trap) => {
      const sprite = new PIXI.Graphics()
      
      if (trap.type === 'spike') {
        sprite.beginFill(0x8a2a2a)
        const spikeCount = Math.floor(trap.width / 10)
        for (let i = 0; i < spikeCount; i++) {
          sprite.drawPolygon([
            i * 10, trap.height,
            i * 10 + 5, 0,
            i * 10 + 10, trap.height
          ])
        }
        sprite.endFill()
      } else if (trap.type === 'fire') {
        sprite.beginFill(0xff4500)
        sprite.drawRect(0, 0, trap.width, trap.height)
        sprite.endFill()
        sprite.beginFill(0xffa500, 0.7)
        sprite.drawRect(2, 2, trap.width - 4, trap.height - 4)
        sprite.endFill()
      } else if (trap.type === 'laser') {
        sprite.beginFill(0xff0000)
        sprite.drawRect(0, trap.height / 2 - 2, trap.width, 4)
        sprite.endFill()
        sprite.beginFill(0xff6666, 0.5)
        sprite.drawRect(0, trap.height / 2 - 5, trap.width, 10)
        sprite.endFill()
      }

      sprite.x = trap.position.x
      sprite.y = trap.position.y

      this.gameContainer!.addChild(sprite)
      this.trapSprites.set(trap.id, sprite)
    })
  }

  private renderGrapplePoints(points: Vector2[]) {
    if (!this.gameContainer) return

    points.forEach((point) => {
      const sprite = new PIXI.Graphics()
      
      sprite.beginFill(0xffd700)
      sprite.drawCircle(0, 0, 12)
      sprite.endFill()

      sprite.beginFill(0xffa500)
      sprite.drawCircle(0, 0, 8)
      sprite.endFill()

      sprite.x = point.x
      sprite.y = point.y

      this.gameContainer!.addChild(sprite)
      this.grapplePointSprites.push(sprite)
    })
  }

  private renderExit(position: Vector2) {
    if (!this.gameContainer) return

    const sprite = new PIXI.Graphics()
    
    sprite.beginFill(0x00ff88, 0.8)
    sprite.drawRect(0, 0, 50, 80)
    sprite.endFill()

    sprite.lineStyle(3, 0x00cc66)
    sprite.drawRect(0, 0, 50, 80)

    sprite.beginFill(0xffffff)
    sprite.drawPolygon([25, 20, 35, 40, 30, 40, 30, 60, 20, 60, 20, 40, 15, 40])
    sprite.endFill()

    sprite.x = position.x
    sprite.y = position.y

    this.gameContainer!.addChild(sprite)
    this.exitSprite = sprite
  }

  private renderEnemies(enemies: Enemy[]) {
    if (!this.gameContainer) return

    enemies.forEach((enemy) => {
      const container = new PIXI.Container()
      
      const body = new PIXI.Graphics()
      body.beginFill(0xcc3333)
      body.drawRect(0, 15, GAME_CONSTANTS.ENEMY.WIDTH, GAME_CONSTANTS.ENEMY.HEIGHT - 15)
      body.endFill()

      const head = new PIXI.Graphics()
      head.beginFill(0x882222)
      head.drawCircle(GAME_CONSTANTS.ENEMY.WIDTH / 2, 12, 15)
      head.endFill()

      const eye = new PIXI.Graphics()
      eye.beginFill(0xffff00)
      const eyeX = enemy.direction === 'right' ? GAME_CONSTANTS.ENEMY.WIDTH / 2 + 5 : GAME_CONSTANTS.ENEMY.WIDTH / 2 - 5
      eye.drawCircle(eyeX, 10, 4)
      eye.endFill()

      container.addChild(body)
      container.addChild(head)
      container.addChild(eye)

      container.x = enemy.position.x
      container.y = enemy.position.y

      this.gameContainer!.addChild(container)
      this.enemySprites.set(enemy.id, container)
    })
  }

  private renderPlayer() {
    if (!this.gameContainer || !this.store) return

    this.playerSprite = new PIXI.Container()

    this.playerBody = new PIXI.Graphics()
    this.updatePlayerAppearance()

    this.playerSprite.addChild(this.playerBody)
    this.gameContainer.addChild(this.playerSprite)
  }

  private updatePlayerAppearance() {
    if (!this.playerSprite || !this.playerBody || !this.store) return

    const player = this.store.player

    this.playerBody.clear()

    const bodyColor = player.isSneaking ? 0x3a5a3a : 0x2a3a4a
    this.playerBody.beginFill(bodyColor)
    this.playerBody.drawRect(0, 15, GAME_CONSTANTS.PLAYER.WIDTH, GAME_CONSTANTS.PLAYER.HEIGHT - 15)
    this.playerBody.endFill()

    const head = new PIXI.Graphics()
    head.beginFill(bodyColor)
    head.drawCircle(GAME_CONSTANTS.PLAYER.WIDTH / 2, 12, 15)
    head.endFill()

    const eye = new PIXI.Graphics()
    eye.beginFill(0xffffff)
    const eyeX = player.facing === 'right' ? GAME_CONSTANTS.PLAYER.WIDTH / 2 + 5 : GAME_CONSTANTS.PLAYER.WIDTH / 2 - 5
    eye.drawCircle(eyeX, 10, 4)
    eye.endFill()

    this.playerSprite.removeChildren()
    this.playerSprite.addChild(this.playerBody)
    this.playerSprite.addChild(head)
    this.playerSprite.addChild(eye)

    if (player.isSneaking) {
      this.playerSprite.alpha = 0.5
    } else {
      this.playerSprite.alpha = 1
    }

    this.playerSprite.x = player.position.x
    this.playerSprite.y = player.position.y
  }

  private renderShurikens(shurikens: Shuriken[]) {
    if (!this.gameContainer) return

    shurikens.forEach((shuriken) => {
      if (!this.shurikenSprites.has(shuriken.id)) {
        const sprite = new PIXI.Graphics()
        
        sprite.beginFill(0xc0c0c0)
        for (let i = 0; i < 4; i++) {
          const angle = (i * Math.PI) / 2
          sprite.drawPolygon([
            Math.cos(angle) * 15, Math.sin(angle) * 15,
            Math.cos(angle + Math.PI / 4) * 5, Math.sin(angle + Math.PI / 4) * 5
          ])
        }
        sprite.endFill()

        sprite.beginFill(0x808080)
        sprite.drawCircle(0, 0, 5)
        sprite.endFill()

        sprite.x = shuriken.position.x
        sprite.y = shuriken.position.y

        this.gameContainer!.addChild(sprite)
        this.shurikenSprites.set(shuriken.id, sprite)
      }
    })
  }

  private renderGrappleHook() {
    if (!this.gameContainer || !this.store) return

    if (this.grappleLine) {
      this.gameContainer.removeChild(this.grappleLine)
      this.grappleLine = null
    }

    if (this.store.grappleHook.isActive) {
      this.grappleLine = new PIXI.Graphics()
      this.grappleLine.lineStyle(3, 0x8b4513)
      this.grappleLine.moveTo(
        this.store.player.position.x + GAME_CONSTANTS.PLAYER.WIDTH / 2,
        this.store.player.position.y
      )
      this.grappleLine.lineTo(
        this.store.grappleHook.targetPoint.x,
        this.store.grappleHook.targetPoint.y
      )

      this.grappleLine.beginFill(0x666666)
      this.grappleLine.drawCircle(
        this.store.grappleHook.targetPoint.x,
        this.store.grappleHook.targetPoint.y,
        8
      )
      this.grappleLine.endFill()

      this.gameContainer.addChild(this.grappleLine)
    }
  }

  private gameLoop() {
    if (!this.isRunning || !this.store) return

    const currentTime = performance.now()
    const deltaTime = (currentTime - this.lastTime) / 16.67
    this.lastTime = currentTime

    if (!this.store.isPaused && this.store.currentScene === 'game') {
      this.update(deltaTime)
      inputManager.update()
    }

    requestAnimationFrame(() => this.gameLoop())
  }

  private update(deltaTime: number) {
    if (!this.store) return

    const level = this.store.currentLevelData

    this.updatePlatforms(level.platforms)
    this.updatePlayer(deltaTime, level.platforms)
    this.updateEnemies(level.enemies)
    this.updateShurikens(deltaTime, level.platforms, level.enemies)
    this.checkTrapCollision()
    this.checkExitCollision(level.exitPosition)
    this.updatePlayerAppearance()
    this.updateSprites()
  }

  private updatePlatforms(platforms: Platform[]) {
    if (!this.store) return

    platforms.forEach((platform) => {
      if (platform.type === 'moving' && platform.moveDirection && platform.moveRange && platform.moveSpeed) {
        const originalX = platform.position.x
        const speed = platform.moveSpeed * (platform.moveDirection.x > 0 ? 1 : -1)
        platform.position.x += speed

        const maxRange = platform.moveRange
        if (Math.abs(platform.position.x - originalX + speed) > maxRange) {
          platform.moveDirection.x *= -1
        }

        const sprite = this.platformSprites.get(platform.id)
        if (sprite) {
          sprite.x = platform.position.x
        }
      }
    })
  }

  private updatePlayer(deltaTime: number, platforms: Platform[]) {
    if (!this.store) return

    const player = this.store.player
    let velocity = { ...player.velocity }
    let position = { ...player.position }

    if (player.isSwinging && this.store.grappleHook.isActive) {
      const hook = this.store.grappleHook
      const pivotPoint = hook.targetPoint
      const ropeLength = hook.length > 0 ? hook.length : GAME_CONSTANTS.GRAPPLE.MAX_LENGTH

      const dx = position.x + GAME_CONSTANTS.PLAYER.WIDTH / 2 - pivotPoint.x
      const dy = position.y - pivotPoint.y
      const currentAngle = Math.atan2(dy, dx)

      let angularVel = hook.angularVelocity || 0

      if (inputManager.isKeyPressed('KeyA')) {
        angularVel -= GAME_CONSTANTS.GRAPPLE.SWING_SPEED * deltaTime
      }
      if (inputManager.isKeyPressed('KeyD')) {
        angularVel += GAME_CONSTANTS.GRAPPLE.SWING_SPEED * deltaTime
      }

      angularVel += Math.cos(currentAngle) * 0.002 * deltaTime
      angularVel *= 0.99

      const newAngle = currentAngle + angularVel

      position.x = pivotPoint.x + Math.cos(newAngle) * ropeLength - GAME_CONSTANTS.PLAYER.WIDTH / 2
      position.y = pivotPoint.y + Math.sin(newAngle) * ropeLength

      this.store.grappleHook.angle = newAngle
      this.store.grappleHook.angularVelocity = angularVel

      this.store.updatePlayerStamina(-GAME_CONSTANTS.PLAYER.SWING_STAMINA_COST * deltaTime)

      if (inputManager.isKeyJustPressed('Space') || this.store.playerStaminaPercent <= 0) {
        this.releaseGrapple()
        velocity.x = -Math.sin(newAngle) * angularVel * ropeLength * 2
        velocity.y = -Math.cos(newAngle) * angularVel * ropeLength * 2
      }
    } else {
      if (inputManager.isKeyPressed('ShiftLeft') && this.store.playerStaminaPercent > 0) {
        this.store.setPlayerSneaking(true)
        this.store.updatePlayerStamina(-GAME_CONSTANTS.PLAYER.SNEAK_STAMINA_COST * deltaTime)
      } else {
        this.store.setPlayerSneaking(false)
        if (this.store.playerStaminaPercent < 100) {
          this.store.updatePlayerStamina(GAME_CONSTANTS.PLAYER.STAMINA_REGEN * deltaTime)
        }
      }

      const moveSpeed = player.isSneaking 
        ? GAME_CONSTANTS.PLAYER.SNEAK_SPEED 
        : GAME_CONSTANTS.PLAYER.SPEED

      if (inputManager.isKeyPressed('KeyA')) {
        velocity.x = -moveSpeed
        this.store.setPlayerFacing('left')
      } else if (inputManager.isKeyPressed('KeyD')) {
        velocity.x = moveSpeed
        this.store.setPlayerFacing('right')
      } else {
        velocity.x *= 0.8
      }

      if (inputManager.isKeyJustPressed('Space') && player.isGrounded) {
        velocity.y = GAME_CONSTANTS.PLAYER.JUMP_FORCE
        this.store.setPlayerGrounded(false)
      }

      velocity.y += GAME_CONSTANTS.GRAVITY * deltaTime
      velocity.y = Math.min(velocity.y, 20)

      position.x += velocity.x * deltaTime
      position.y += velocity.y * deltaTime
    }

    let isGrounded = false
    
    for (const platform of platforms) {
      const playerRect = {
        x: position.x,
        y: position.y,
        width: GAME_CONSTANTS.PLAYER.WIDTH,
        height: GAME_CONSTANTS.PLAYER.HEIGHT
      }
      
      const platformRect = {
        x: platform.position.x,
        y: platform.position.y,
        width: platform.width,
        height: platform.height
      }

      const result = Physics.resolveCollision(playerRect, velocity, platformRect)
      position = { x: result.rect.x, y: result.rect.y }
      velocity = result.velocity
      if (result.isGrounded) isGrounded = true
    }

    position.x = Physics.clamp(position.x, 0, GAME_CONSTANTS.CANVAS_WIDTH - GAME_CONSTANTS.PLAYER.WIDTH)
    if (position.y > GAME_CONSTANTS.CANVAS_HEIGHT) {
      this.store.updatePlayerHealth(-100)
      if (this.store.player.health <= 0) {
        this.store.gameOver()
      }
    }

    this.store.updatePlayerPosition(position)
    this.store.updatePlayerVelocity(velocity)
    this.store.setPlayerGrounded(isGrounded)

    if (inputManager.isKeyJustPressed('KeyJ') && this.store.playerStaminaPercent >= GAME_CONSTANTS.SHURIKEN.STAMINA_COST) {
      this.throwShuriken()
    }

    if (inputManager.isMouseButtonJustPressed(0) && !this.store.grappleHook.isActive && this.store.playerStaminaPercent >= GAME_CONSTANTS.GRAPPLE.STAMINA_COST) {
      this.tryShootGrapple()
    }
  }

  private throwShuriken() {
    if (!this.store) return

    const direction = this.store.player.facing === 'right' ? 1 : -1
    const shuriken: Shuriken = {
      id: `shuriken-${Date.now()}`,
      position: {
        x: this.store.player.position.x + GAME_CONSTANTS.PLAYER.WIDTH / 2,
        y: this.store.player.position.y + GAME_CONSTANTS.PLAYER.HEIGHT / 2
      },
      velocity: {
        x: direction * GAME_CONSTANTS.SHURIKEN.SPEED,
        y: 0
      },
      isActive: true
    }

    this.store.addShuriken(shuriken)
    this.store.updatePlayerStamina(-GAME_CONSTANTS.SHURIKEN.STAMINA_COST)
  }

  private tryShootGrapple() {
    if (!this.store) return

    const level = this.store.currentLevelData
    const playerPos = {
      x: this.store.player.position.x + GAME_CONSTANTS.PLAYER.WIDTH / 2,
      y: this.store.player.position.y
    }

    let closestPoint: Vector2 | null = null
    let closestDist = Infinity

    level.grapplePoints.forEach((point) => {
      const dist = Physics.distance(playerPos, point)
      if (dist <= GAME_CONSTANTS.GRAPPLE.MAX_LENGTH && dist < closestDist) {
        closestPoint = point
        closestDist = dist
      }
    })

    if (closestPoint) {
      this.store.setGrappleHookActive(true)
      this.store.setGrappleHookTarget(closestPoint)
      this.store.setPlayerSwinging(true)
      this.store.updatePlayerStamina(-GAME_CONSTANTS.GRAPPLE.STAMINA_COST)

      const dx = this.store.player.position.x + GAME_CONSTANTS.PLAYER.WIDTH / 2 - closestPoint.x
      const dy = this.store.player.position.y - closestPoint.y
      const initialAngle = Math.atan2(dy, dx)
      this.store.grappleHook.angle = initialAngle
      this.store.grappleHook.length = Math.sqrt(dx * dx + dy * dy)
      this.store.grappleHook.angularVelocity = 0
    }
  }

  private releaseGrapple() {
    if (!this.store) return
    this.store.setGrappleHookActive(false)
    this.store.setPlayerSwinging(false)
    this.store.grappleHook.angularVelocity = 0
  }

  private updateEnemies(enemies: Enemy[]) {
    if (!this.store) return

    enemies.forEach((enemy) => {
      const targetPoint = enemy.patrolPath[enemy.currentPathIndex]
      const dx = targetPoint.x - enemy.position.x
      const dist = Math.abs(dx)

      if (dist < 5) {
        enemy.currentPathIndex = (enemy.currentPathIndex + 1) % enemy.patrolPath.length
        enemy.direction = enemy.direction === 'right' ? 'left' : 'right'
      } else {
        const moveDir = dx > 0 ? 1 : -1
        enemy.position.x += moveDir * enemy.speed
        enemy.direction = moveDir > 0 ? 'right' : 'left'
      }

      if (!this.store.player.isSneaking) {
        const playerRect = {
          x: this.store.player.position.x,
          y: this.store.player.position.y,
          width: GAME_CONSTANTS.PLAYER.WIDTH,
          height: GAME_CONSTANTS.PLAYER.HEIGHT
        }
        const enemyRect = {
          x: enemy.position.x,
          y: enemy.position.y,
          width: GAME_CONSTANTS.ENEMY.WIDTH,
          height: GAME_CONSTANTS.ENEMY.HEIGHT
        }

        if (Physics.checkCollision(playerRect, enemyRect)) {
          this.store.updatePlayerHealth(-GAME_CONSTANTS.ENEMY.DAMAGE)
          if (this.store.player.health <= 0) {
            this.store.gameOver()
          }
        }
      }
    })
  }

  private updateShurikens(deltaTime: number, platforms: Platform[], enemies: Enemy[]) {
    if (!this.store) return

    const shurikensToRemove: string[] = []

    this.store.shurikens.forEach((shuriken) => {
      shuriken.position.x += shuriken.velocity.x * deltaTime

      const shurikenRect = {
        x: shuriken.position.x - 10,
        y: shuriken.position.y - 10,
        width: 20,
        height: 20
      }

      if (shuriken.position.x < 0 || shuriken.position.x > GAME_CONSTANTS.CANVAS_WIDTH) {
        shurikensToRemove.push(shuriken.id)
        return
      }

      for (const platform of platforms) {
        const platformRect = {
          x: platform.position.x,
          y: platform.position.y,
          width: platform.width,
          height: platform.height
        }

        if (Physics.checkCollision(shurikenRect, platformRect)) {
          shurikensToRemove.push(shuriken.id)
          return
        }
      }

      for (const enemy of enemies) {
        const enemyRect = {
          x: enemy.position.x,
          y: enemy.position.y,
          width: GAME_CONSTANTS.ENEMY.WIDTH,
          height: GAME_CONSTANTS.ENEMY.HEIGHT
        }

        if (Physics.checkCollision(shurikenRect, enemyRect)) {
          this.store.damageEnemy(enemy.id, GAME_CONSTANTS.SHURIKEN.DAMAGE)
          shurikensToRemove.push(shuriken.id)
          return
        }
      }
    })

    shurikensToRemove.forEach((id) => {
      this.store!.removeShuriken(id)
      const sprite = this.shurikenSprites.get(id)
      if (sprite && this.gameContainer) {
        this.gameContainer.removeChild(sprite)
        this.shurikenSprites.delete(id)
      }
    })
  }

  private checkTrapCollision() {
    if (!this.store) return

    const level = this.store.currentLevelData
    const playerRect = {
      x: this.store.player.position.x,
      y: this.store.player.position.y,
      width: GAME_CONSTANTS.PLAYER.WIDTH,
      height: GAME_CONSTANTS.PLAYER.HEIGHT
    }

    level.traps.forEach((trap) => {
      if (!trap.isActive) return

      const trapRect = {
        x: trap.position.x,
        y: trap.position.y,
        width: trap.width,
        height: trap.height
      }

      if (Physics.checkCollision(playerRect, trapRect)) {
        this.store.updatePlayerHealth(-trap.damage)
        if (this.store.player.health <= 0) {
          this.store.gameOver()
        }
      }
    })
  }

  private checkExitCollision(exitPosition: Vector2) {
    if (!this.store) return

    const playerRect = {
      x: this.store.player.position.x,
      y: this.store.player.position.y,
      width: GAME_CONSTANTS.PLAYER.WIDTH,
      height: GAME_CONSTANTS.PLAYER.HEIGHT
    }

    const exitRect = {
      x: exitPosition.x,
      y: exitPosition.y,
      width: 50,
      height: 80
    }

    if (Physics.checkCollision(playerRect, exitRect)) {
      const healthPercent = this.store.playerHealthPercent
      let stars = 1
      if (healthPercent >= 80) stars = 3
      else if (healthPercent >= 50) stars = 2

      this.store.completeLevel(stars)
      this.store.victory()
    }
  }

  private updateSprites() {
    if (!this.store || !this.gameContainer) return

    this.store.currentLevelData.enemies.forEach((enemy) => {
      if (!this.enemySprites.has(enemy.id)) {
        const container = new PIXI.Container()
        
        const body = new PIXI.Graphics()
        body.beginFill(0xcc3333)
        body.drawRect(0, 15, GAME_CONSTANTS.ENEMY.WIDTH, GAME_CONSTANTS.ENEMY.HEIGHT - 15)
        body.endFill()

        const head = new PIXI.Graphics()
        head.beginFill(0x882222)
        head.drawCircle(GAME_CONSTANTS.ENEMY.WIDTH / 2, 12, 15)
        head.endFill()

        const eye = new PIXI.Graphics()
        eye.beginFill(0xffff00)
        const eyeX = enemy.direction === 'right' ? GAME_CONSTANTS.ENEMY.WIDTH / 2 + 5 : GAME_CONSTANTS.ENEMY.WIDTH / 2 - 5
        eye.drawCircle(eyeX, 10, 4)
        eye.endFill()

        container.addChild(body)
        container.addChild(head)
        container.addChild(eye)

        container.x = enemy.position.x
        container.y = enemy.position.y

        this.gameContainer!.addChild(container)
        this.enemySprites.set(enemy.id, container)
      }
    })

    this.enemySprites.forEach((sprite, id) => {
      const enemy = this.store!.currentLevelData.enemies.find(e => e.id === id)
      if (enemy) {
        sprite.x = enemy.position.x
        sprite.y = enemy.position.y
      } else {
        if (this.gameContainer) {
          this.gameContainer.removeChild(sprite)
          this.enemySprites.delete(id)
        }
      }
    })

    this.store.shurikens.forEach((shuriken) => {
      if (!this.shurikenSprites.has(shuriken.id)) {
        const sprite = new PIXI.Graphics()
        
        sprite.beginFill(0xc0c0c0)
        for (let i = 0; i < 4; i++) {
          const angle = (i * Math.PI) / 2
          sprite.drawPolygon([
            Math.cos(angle) * 15, Math.sin(angle) * 15,
            Math.cos(angle + Math.PI / 4) * 5, Math.sin(angle + Math.PI / 4) * 5
          ])
        }
        sprite.endFill()

        sprite.beginFill(0x808080)
        sprite.drawCircle(0, 0, 5)
        sprite.endFill()

        sprite.x = shuriken.position.x
        sprite.y = shuriken.position.y

        this.gameContainer!.addChild(sprite)
        this.shurikenSprites.set(shuriken.id, sprite)
      }
    })

    this.shurikenSprites.forEach((sprite, id) => {
      const shuriken = this.store!.shurikens.find(s => s.id === id)
      if (shuriken) {
        sprite.x = shuriken.position.x
        sprite.y = shuriken.position.y
        sprite.rotation += 0.3
      } else {
        if (this.gameContainer) {
          this.gameContainer.removeChild(sprite)
          this.shurikenSprites.delete(id)
        }
      }
    })

    this.renderGrappleHook()
  }

  destroy() {
    this.stop()
    if (this.app) {
      this.app.destroy(true)
      this.app = null
    }
    inputManager.destroy()
  }
}

export const gameEngine = new GameEngine()
