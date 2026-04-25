export const GAME_CONSTANTS = {
  CANVAS_WIDTH: 1200,
  CANVAS_HEIGHT: 700,
  GRAVITY: 0.6,
  PLAYER: {
    WIDTH: 40,
    HEIGHT: 60,
    SPEED: 5,
    JUMP_FORCE: -14,
    SNEAK_SPEED: 2,
    MAX_HEALTH: 100,
    MAX_STAMINA: 100,
    STAMINA_REGEN: 0.5,
    SNEAK_STAMINA_COST: 0.3,
    SWING_STAMINA_COST: 0.1
  },
  SHURIKEN: {
    SPEED: 12,
    DAMAGE: 30,
    STAMINA_COST: 10
  },
  GRAPPLE: {
    MAX_LENGTH: 300,
    SWING_SPEED: 0.05,
    STAMINA_COST: 5
  },
  ENEMY: {
    WIDTH: 40,
    HEIGHT: 60,
    SPEED: 2,
    HEALTH: 50,
    DAMAGE: 20
  },
  LEVELS: [
    {
      id: 1,
      name: '第一章：觉醒',
      platforms: [
        { x: 0, y: 600, width: 1200, height: 100, type: 'normal' as const },
        { x: 200, y: 450, width: 150, height: 20, type: 'normal' as const },
        { x: 500, y: 380, width: 150, height: 20, type: 'normal' as const },
        { x: 800, y: 300, width: 150, height: 20, type: 'normal' as const },
        { x: 950, y: 500, width: 150, height: 20, type: 'normal' as const }
      ],
      enemies: [
        { x: 600, y: 540, patrol: [{ x: 500, y: 540 }, { x: 700, y: 540 }] }
      ],
      traps: [],
      grapplePoints: [{ x: 700, y: 200 }, { x: 1000, y: 150 }],
      playerStart: { x: 100, y: 500 },
      exitPosition: { x: 1050, y: 440 }
    },
    {
      id: 2,
      name: '第二章：试炼',
      platforms: [
        { x: 0, y: 600, width: 300, height: 100, type: 'normal' as const },
        { x: 400, y: 500, width: 100, height: 20, type: 'moving' as const, moveDirection: { x: 0, y: 1 }, moveSpeed: 2, moveRange: 100 },
        { x: 600, y: 400, width: 150, height: 20, type: 'normal' as const },
        { x: 300, y: 300, width: 100, height: 20, type: 'normal' as const },
        { x: 500, y: 200, width: 150, height: 20, type: 'normal' as const },
        { x: 800, y: 600, width: 400, height: 100, type: 'normal' as const },
        { x: 900, y: 350, width: 200, height: 20, type: 'normal' as const }
      ],
      enemies: [
        { x: 650, y: 340, patrol: [{ x: 600, y: 340 }, { x: 700, y: 340 }] },
        { x: 950, y: 540, patrol: [{ x: 850, y: 540 }, { x: 1100, y: 540 }] }
      ],
      traps: [
        { x: 350, y: 580, width: 50, height: 20, type: 'spike' as const, damage: 10 },
        { x: 750, y: 580, width: 50, height: 20, type: 'fire' as const, damage: 15 }
      ],
      grapplePoints: [{ x: 350, y: 150 }, { x: 750, y: 100 }],
      playerStart: { x: 100, y: 500 },
      exitPosition: { x: 1050, y: 290 }
    },
    {
      id: 3,
      name: '第三章：对决',
      platforms: [
        { x: 0, y: 600, width: 1200, height: 100, type: 'normal' as const },
        { x: 100, y: 450, width: 100, height: 20, type: 'normal' as const },
        { x: 300, y: 350, width: 100, height: 20, type: 'normal' as const },
        { x: 500, y: 450, width: 200, height: 20, type: 'normal' as const },
        { x: 800, y: 350, width: 150, height: 20, type: 'normal' as const },
        { x: 600, y: 200, width: 150, height: 20, type: 'normal' as const }
      ],
      enemies: [
        { x: 550, y: 540, patrol: [{ x: 500, y: 540 }, { x: 650, y: 540 }] },
        { x: 850, y: 290, patrol: [{ x: 800, y: 290 }, { x: 900, y: 290 }] },
        { x: 650, y: 140, patrol: [{ x: 600, y: 140 }, { x: 700, y: 140 }] }
      ],
      traps: [
        { x: 200, y: 580, width: 80, height: 20, type: 'spike' as const, damage: 15 },
        { x: 400, y: 580, width: 80, height: 20, type: 'laser' as const, damage: 20 }
      ],
      grapplePoints: [{ x: 400, y: 200 }, { x: 700, y: 80 }],
      playerStart: { x: 100, y: 500 },
      exitPosition: { x: 650, y: 140 }
    }
  ]
}
