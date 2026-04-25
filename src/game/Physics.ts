import type { Vector2, Rectangle } from '@/types'

export class Physics {
  static checkCollision(a: Rectangle, b: Rectangle): boolean {
    return (
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y
    )
  }

  static checkPointInRect(point: Vector2, rect: Rectangle): boolean {
    return (
      point.x >= rect.x &&
      point.x <= rect.x + rect.width &&
      point.y >= rect.y &&
      point.y <= rect.y + rect.height
    )
  }

  static distance(a: Vector2, b: Vector2): number {
    const dx = b.x - a.x
    const dy = b.y - a.y
    return Math.sqrt(dx * dx + dy * dy)
  }

  static normalize(v: Vector2): Vector2 {
    const length = Math.sqrt(v.x * v.x + v.y * v.y)
    if (length === 0) return { x: 0, y: 0 }
    return { x: v.x / length, y: v.y / length }
  }

  static angle(a: Vector2, b: Vector2): number {
    return Math.atan2(b.y - a.y, b.x - a.x)
  }

  static clamp(value: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, value))
  }

  static rectToCenter(rect: Rectangle): Vector2 {
    return {
      x: rect.x + rect.width / 2,
      y: rect.y + rect.height / 2
    }
  }

  static resolveCollision(
    playerRect: Rectangle,
    playerVel: Vector2,
    platform: Rectangle
  ): { rect: Rectangle; velocity: Vector2; isGrounded: boolean } {
    const result = {
      rect: { ...playerRect },
      velocity: { ...playerVel },
      isGrounded: false
    }

    if (!this.checkCollision(playerRect, platform)) {
      return result
    }

    const overlapX = Math.min(
      playerRect.x + playerRect.width - platform.x,
      platform.x + platform.width - playerRect.x
    )
    const overlapY = Math.min(
      playerRect.y + playerRect.height - platform.y,
      platform.y + platform.height - playerRect.y
    )

    if (overlapX < overlapY) {
      if (playerRect.x + playerRect.width / 2 < platform.x + platform.width / 2) {
        result.rect.x = platform.x - playerRect.width
      } else {
        result.rect.x = platform.x + platform.width
      }
      result.velocity.x = 0
    } else {
      if (playerRect.y + playerRect.height / 2 < platform.y + platform.height / 2) {
        result.rect.y = platform.y - playerRect.height
        result.velocity.y = 0
        result.isGrounded = true
      } else {
        result.rect.y = platform.y + platform.height
        result.velocity.y = 0
      }
    }

    return result
  }
}
