// input.js — keyboard and mouse state for Gobble Run.
// One job: turn raw browser events into a small polled state object the
// game loop reads, plus edge-triggered "pressed" flags for jumps and menus.

export class Input {
  constructor(canvas) {
    this.left = false;
    this.right = false;
    this.up = false;
    this.down = false;
    this.dash = false;
    this.jumpPressed = false;   // edge: set on keydown, consumed by the turkey
    this.confirmPressed = false; // edge: Enter / Space / click for menus
    this.clickedAt = null;       // last canvas click in canvas coordinates

    const down = (e) => {
      const k = e.code;
      if (k === "ArrowLeft" || k === "KeyA") this.left = true;
      if (k === "ArrowRight" || k === "KeyD") this.right = true;
      if (k === "ArrowUp" || k === "KeyW" || k === "Space") {
        if (!this.up) this.jumpPressed = true;
        this.up = true;
      }
      if (k === "ArrowDown" || k === "KeyS") this.down = true;
      if (k === "ShiftLeft" || k === "ShiftRight" || k === "KeyJ") this.dash = true;
      if (k === "Enter" || k === "Space") this.confirmPressed = true;
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(k)) e.preventDefault();
    };
    const up = (e) => {
      const k = e.code;
      if (k === "ArrowLeft" || k === "KeyA") this.left = false;
      if (k === "ArrowRight" || k === "KeyD") this.right = false;
      if (k === "ArrowUp" || k === "KeyW" || k === "Space") this.up = false;
      if (k === "ArrowDown" || k === "KeyS") this.down = false;
      if (k === "ShiftLeft" || k === "ShiftRight" || k === "KeyJ") this.dash = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    canvas.addEventListener("pointerdown", (e) => {
      const r = canvas.getBoundingClientRect();
      this.clickedAt = {
        x: (e.clientX - r.left) * (canvas.width / r.width),
        y: (e.clientY - r.top) * (canvas.height / r.height),
      };
      this.confirmPressed = true;
    });
  }

  // Called once per frame after the loop has read the edge flags.
  endFrame() {
    this.jumpPressed = false;
    this.confirmPressed = false;
    this.clickedAt = null;
  }
}
