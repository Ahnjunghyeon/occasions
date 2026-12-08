type Position = { x: number; y: number };
type Gesture = Position & { pointer: number; originX: number; originY: number; dragged: boolean };

const directions: Record<string, readonly [number, number]> = {
  ArrowLeft: [-1, 0], KeyA: [-1, 0],
  ArrowUp: [0, -1], KeyW: [0, -1],
  ArrowDown: [0, 1], KeyS: [0, 1],
  ArrowRight: [1, 0], KeyD: [1, 0],
};
export const lobbySize = { width: 810, height: 540 };
const walkFrames = 24;
const spriteWidth = 88;
const spriteHeight = 128;
const spriteDirections = { front: 0, left: 1, right: 2, back: 3 };
const aisle = { center: lobbySize.width / 2, top: 326, bottom: 516 };

function depthAt(y: number) {
  return (y - aisle.top) / (aisle.bottom - aisle.top);
}

function aislePosition(x: number, y: number): Position {
  const floorY = Math.min(aisle.bottom, Math.max(aisle.top, y));
  const halfWidth = 48 + depthAt(floorY) * 88;
  return { x: Math.min(aisle.center + halfWidth, Math.max(aisle.center - halfWidth, x)), y: floorY };
}

export function attachLobby(
  world: HTMLCanvasElement,
  frame: HTMLDivElement,
  joystick: HTMLDivElement,
  knob: HTMLDivElement,
  onArrivalChange: (target: string | null) => void,
  mode: "general" | "exterior" | "wedding" = "general",
) {
  const context = world.getContext('2d');
  if (!context) return;
  const scene = context;
  const background = new Image();
  background.src = {
    general: '/assets/reception-lobby.webp',
    exterior: '/assets/wedding-entry.webp',
    wedding: '/assets/wedding-desks.webp',
  }[mode];
  const character = new Image();
  character.src = '/assets/maru-walk.webp';
  const narrow = matchMedia('(max-width: 650px)');
  const player = { x: aisle.center, y: 474 };
  const heldKeys = new Set<string>();
  const events = new AbortController();
  const eventOptions = { signal: events.signal };
  let arrived: string | null = null;
  const floorTop = mode === 'exterior' ? 379 : 326;

  function constrain(x: number, y: number): Position {
    if (mode === 'general') return aislePosition(x, y);
    return { x: Math.max(85, Math.min(725, x)), y: Math.max(floorTop, Math.min(516, y)) };
  }

  function arrivalTarget(): string | null {
    if (mode === 'exterior') return player.y <= 386 && Math.abs(player.x - aisle.center) < 92 ? 'door' : null;
    if (player.y >= 359) return null;
    if (mode === 'general') return 'desk';
    if (Math.abs(player.x - 232) < 85) return 'groom';
    if (Math.abs(player.x - 575) < 85) return 'bride';
    return null;
  }
  let step = 0;
  let facing: 'front' | 'back' | 'left' | 'right' = 'front';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let tapDestination: Position | null = null;
  let gesture: Gesture | null = null;
  let lastFrame = performance.now();

  function releaseGesture() {
    if (!gesture) return;
    const { pointer } = gesture;
    gesture = null;
    joystick.hidden = true;
    knob.style.removeProperty('transform');
    if (frame.hasPointerCapture(pointer)) frame.releasePointerCapture(pointer);
  }

  function resetMovement() {
    heldKeys.clear();
    tapDestination = null;
    releaseGesture();
  }

  function box(x: number, y: number, width: number, height: number, color: string) {
    scene.fillStyle = color;
    scene.fillRect(x, y, width, height);
  }

  function oval(x: number, y: number, rx: number, ry: number, color: string | CanvasGradient) {
    scene.beginPath();
    scene.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    scene.fillStyle = color;
    scene.fill();
  }

  function label(value: string, x: number, y: number, size: number, color: string) {
    scene.fillStyle = color;
    scene.textAlign = 'center';
    scene.font = '700 ' + size + 'px system-ui';
    scene.fillText(value, x, y);
  }

  function roundedBox(x: number, y: number, width: number, height: number, radius: number, color: string) {
    scene.beginPath();
    scene.roundRect(x, y, width, height, radius);
    scene.fillStyle = color;
    scene.fill();
  }

  function drawCharacter() {
    if (!character.complete || !character.naturalWidth) return;
    const { x, y } = player;
    const scale = (.66 + depthAt(y) * .34) * (narrow.matches ? 1.13 : 1);
    const frame = step && !reducedMotion.matches ? Math.floor(step * walkFrames) % walkFrames : walkFrames;
    const index = spriteDirections[facing] * (walkFrames + 1) + frame;

    scene.save();
    scene.translate(x, y);
    scene.scale(scale, scale);
    oval(0, 3, arrived ? 26 : 19, 5, arrived ? '#f9dfb27a' : '#28191a55');
    scene.drawImage(character,
      (index % 10) * spriteWidth, Math.floor(index / 10) * spriteHeight, spriteWidth, spriteHeight,
      -30, -82, 60, 88);
    scene.restore();
  }

  function draw() {
    scene.save();
    box(0, 0, lobbySize.width, lobbySize.height, '#d4c1b0');
    if (background.complete && background.naturalWidth) {
      // Background and movement share the full 3:2 canvas at every screen width.
      scene.drawImage(background, 0, 0, lobbySize.width, lobbySize.height);
    }
    if (mode === 'general') {
      roundedBox(343, 102, 124, 30, 5, '#fcf5eadd');
      label('경조사 접수대', aisle.center, 122, 14, '#44322e');
    }
    drawCharacter();
    scene.restore();
  }

  function resizeWorld() {
    world.width = lobbySize.width;
    world.height = lobbySize.height;
    movePlayer(0, 0);
  }

  function movePlayer(dx: number, dy: number) {
    const { x, y } = constrain(player.x + dx, player.y + dy);
    const movedX = x - player.x;
    const movedY = y - player.y;
    const distance = Math.hypot(movedX, movedY);
    step = distance ? step + distance / 225 : 0;
    if (distance > 0.01) {
      if (Math.abs(dy) >= Math.abs(dx) && movedY) facing = movedY < 0 ? 'back' : 'front';
      else if (movedX) facing = movedX < 0 ? 'left' : 'right';
      else if (movedY) facing = movedY < 0 ? 'back' : 'front';
    }
    player.x = x;
    player.y = y;
    const isNear = arrivalTarget();
    if (arrived !== isNear) {
      arrived = isNear;
      onArrivalChange(arrived);
    }
    draw();
  }

  function update(now: number) {
    if (document.querySelector('dialog[open]')) resetMovement();
    const dt = Math.min((now - lastFrame) / 1000, .1);
    lastFrame = now;
    {
      let x = 0;
      let y = 0;
      for (const key of heldKeys) {
        const [dx, dy] = directions[key];
        x += dx;
        y += dy;
      }
      x = Math.sign(x) + (gesture?.x ?? 0);
      y = Math.sign(y) + (gesture?.y ?? 0);
      if (tapDestination) {
        const dx = tapDestination.x - player.x;
        const dy = tapDestination.y - player.y;
        const distance = Math.hypot(dx, dy);
        if (distance <= 225 * dt) {
          movePlayer(dx, dy);
          tapDestination = null;
        } else {
          movePlayer(dx / distance * 225 * dt, dy / distance * 225 * dt);
        }
      } else if (x || y) {
        const distance = 225 * dt / Math.max(1, Math.hypot(x, y));
        movePlayer(x * distance, y * distance);
      } else if (step) {
        movePlayer(0, 0);
      }
    }
    frameId = requestAnimationFrame(update);
  }
  let frameId = requestAnimationFrame(update);
  narrow.addEventListener('change', () => {
    tapDestination = null;
    resizeWorld();
  }, eventOptions);

  document.addEventListener('keydown', event => {
    if (document.querySelector('dialog[open]') || !Object.hasOwn(directions, event.code) || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    tapDestination = null;
    if (heldKeys.has(event.code)) return;
    const [x, y] = directions[event.code];
    if (![...heldKeys].some(key => directions[key][0] === x && directions[key][1] === y)) {
      movePlayer(x * 12, y * 12);
    }
    heldKeys.add(event.code);
  }, eventOptions);
  document.addEventListener('keyup', event => heldKeys.delete(event.code), eventOptions);
  window.addEventListener('blur', resetMovement, eventOptions);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) resetMovement();
  }, eventOptions);

  frame.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' || gesture || event.button !== 0) return;
    const bounds = frame.getBoundingClientRect();
    tapDestination = null;
    gesture = { pointer: event.pointerId, originX: event.clientX, originY: event.clientY, x: 0, y: 0, dragged: false };
    joystick.style.left = (event.clientX - bounds.left - frame.clientLeft) + 'px';
    joystick.style.top = (event.clientY - bounds.top - frame.clientTop) + 'px';
    joystick.hidden = false;
    frame.setPointerCapture(event.pointerId);
  }, eventOptions);
  frame.addEventListener('pointermove', event => {
    if (gesture?.pointer !== event.pointerId) return;
    const x = event.clientX - gesture.originX;
    const y = event.clientY - gesture.originY;
    const distance = Math.hypot(x, y);
    const radius = 29;
    const deadZone = 5;
    const displacement = Math.max(0, Math.min(1, (distance - deadZone) / (radius - deadZone)));
    gesture.dragged ||= distance > deadZone;
    const scale = displacement / (distance || 1);
    gesture.x = x * scale;
    gesture.y = y * scale;
    knob.style.transform = 'translate(' + gesture.x * radius + 'px,' + gesture.y * radius + 'px)';
  }, eventOptions);
  frame.addEventListener('pointerup', event => {
    if (mode !== 'general' && event.pointerType === 'mouse' && event.button === 0) {
      const bounds = world.getBoundingClientRect();
      tapDestination = constrain((event.clientX - bounds.left) * world.width / bounds.width, (event.clientY - bounds.top) * world.height / bounds.height);
      return;
    }
    if (gesture?.pointer !== event.pointerId) return;
    const tapped = !gesture.dragged;
    releaseGesture();
    if (!tapped) return;
    const bounds = world.getBoundingClientRect();
    const x = (event.clientX - bounds.left) * world.width / bounds.width;
    const y = (event.clientY - bounds.top) * world.height / bounds.height;
    tapDestination = constrain(x, y);
  }, eventOptions);
  for (const type of ['pointercancel', 'lostpointercapture'] as const) {
    frame.addEventListener(type, event => {
      if (gesture?.pointer === event.pointerId) releaseGesture();
    }, eventOptions);
  }


  background.addEventListener('load', draw, eventOptions);
  character.addEventListener('load', draw, eventOptions);
  resizeWorld();
  return () => {
    events.abort();
    resetMovement();
    cancelAnimationFrame(frameId);
  };
}
