type KeyState = Record<string, boolean>

class InputManager {
  private keys: KeyState = {}
  private justPressed: KeyState = {}
  private justReleased: KeyState = {}
  private mousePosition = { x: 0, y: 0 }
  private mouseButtonsPressed: Set<number> = new Set()
  private mouseButtonsJustPressed: Set<number> = new Set()
  private mouseButtonsJustReleased: Set<number> = new Set()

  constructor() {
    window.addEventListener('keydown', this.handleKeyDown.bind(this))
    window.addEventListener('keyup', this.handleKeyUp.bind(this))
    window.addEventListener('mousemove', this.handleMouseMove.bind(this))
    window.addEventListener('mousedown', this.handleMouseDown.bind(this))
    window.addEventListener('mouseup', this.handleMouseUp.bind(this))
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
    window.removeEventListener('keydown', this.handleKeyDown.bind(this))
    window.removeEventListener('keyup', this.handleKeyUp.bind(this))
    window.removeEventListener('mousemove', this.handleMouseMove.bind(this))
    window.removeEventListener('mousedown', this.handleMouseDown.bind(this))
    window.removeEventListener('mouseup', this.handleMouseUp.bind(this))
  }
}

export const inputManager = new InputManager()
