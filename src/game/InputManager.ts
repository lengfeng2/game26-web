type KeyState = Record<string, boolean>

class InputManager {
  private keys: KeyState = {}
  private justPressed: KeyState = {}
  private justReleased: KeyState = {}
  private mousePosition = { x: 0, y: 0 }
  private mouseButtonsPressed: Set<number> = new Set()
  private mouseButtonsJustPressed: Set<number> = new Set()
  private mouseButtonsJustReleased: Set<number> = new Set()
  private boundHandleKeyDown: (e: KeyboardEvent) => void
  private boundHandleKeyUp: (e: KeyboardEvent) => void
  private boundHandleMouseMove: (e: MouseEvent) => void
  private boundHandleMouseDown: (e: MouseEvent) => void
  private boundHandleMouseUp: (e: MouseEvent) => void
  private isInitialized: boolean = false

  constructor() {
    this.boundHandleKeyDown = this.handleKeyDown.bind(this)
    this.boundHandleKeyUp = this.handleKeyUp.bind(this)
    this.boundHandleMouseMove = this.handleMouseMove.bind(this)
    this.boundHandleMouseDown = this.handleMouseDown.bind(this)
    this.boundHandleMouseUp = this.handleMouseUp.bind(this)
  }

  init() {
    if (this.isInitialized) return
    this.isInitialized = true
    window.addEventListener('keydown', this.boundHandleKeyDown)
    window.addEventListener('keyup', this.boundHandleKeyUp)
    window.addEventListener('mousemove', this.boundHandleMouseMove)
    window.addEventListener('mousedown', this.boundHandleMouseDown)
    window.addEventListener('mouseup', this.boundHandleMouseUp)
  }

  private handleKeyDown(e: KeyboardEvent) {
    if (!this.keys[e.code]) {
      this.justPressed[e.code] = true
    }
    this.keys[e.code] = true
  }

  private handleKeyUp(e: KeyboardEvent) {
    if (this.keys[e.code]) {
      this.justReleased[e.code] = true
    }
    this.keys[e.code] = false
  }

  private handleMouseMove(e: MouseEvent) {
    this.mousePosition = { x: e.clientX, y: e.clientY }
  }

  private handleMouseDown(e: MouseEvent) {
    if (!this.mouseButtonsPressed.has(e.button)) {
      this.mouseButtonsJustPressed.add(e.button)
    }
    this.mouseButtonsPressed.add(e.button)
  }

  private handleMouseUp(e: MouseEvent) {
    if (this.mouseButtonsPressed.has(e.button)) {
      this.mouseButtonsJustReleased.add(e.button)
    }
    this.mouseButtonsPressed.delete(e.button)
  }

  update() {
    this.justPressed = {}
    this.justReleased = {}
    this.mouseButtonsJustPressed.clear()
    this.mouseButtonsJustReleased.clear()
  }

  isKeyPressed(key: string): boolean {
    return this.keys[key] || false
  }

  isKeyJustPressed(key: string): boolean {
    return this.justPressed[key] || false
  }

  isKeyJustReleased(key: string): boolean {
    return this.justReleased[key] || false
  }

  getMousePosition(): { x: number; y: number } {
    return { ...this.mousePosition }
  }

  isMouseButtonPressed(button: number): boolean {
    return this.mouseButtonsPressed.has(button)
  }

  isMouseButtonJustPressed(button: number): boolean {
    return this.mouseButtonsJustPressed.has(button)
  }

  isMouseButtonJustReleased(button: number): boolean {
    return this.mouseButtonsJustReleased.has(button)
  }

  destroy() {
    if (!this.isInitialized) return
    this.isInitialized = false
    window.removeEventListener('keydown', this.boundHandleKeyDown)
    window.removeEventListener('keyup', this.boundHandleKeyUp)
    window.removeEventListener('mousemove', this.boundHandleMouseMove)
    window.removeEventListener('mousedown', this.boundHandleMouseDown)
    window.removeEventListener('mouseup', this.boundHandleMouseUp)
    this.keys = {}
    this.justPressed = {}
    this.justReleased = {}
    this.mouseButtonsPressed.clear()
    this.mouseButtonsJustPressed.clear()
    this.mouseButtonsJustReleased.clear()
  }
}

export const inputManager = new InputManager()
