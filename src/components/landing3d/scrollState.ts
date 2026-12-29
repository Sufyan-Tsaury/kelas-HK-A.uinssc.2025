import * as THREE from 'three';

export interface Scroll3DState {
  progress: number;
  selectedId: string;
  propBounds: Record<string, unknown>;
  phase: string;
  focusedId: string | null;
  hoveredId: string | null;
  outro: number;
  entrance: number;
  reduced: boolean;
  pointer: THREE.Vector2;
  pointerVelocity: number;
  bubbleCenter: THREE.Vector3;
  bubbleRadius: number;
  bubbleBase: number;
  bubbleHover: number;
  propHover: number;
  rippleAt: number;
  rippleDir: THREE.Vector3;
  palmX: number;
  palmY: number;
}

export const scrollState: Scroll3DState = {
  progress: 0,
  selectedId: 'web-kelas',
  propBounds: {},
  phase: 'HERO',
  focusedId: null,
  hoveredId: null,
  outro: 0,
  entrance: 0,
  reduced: false,

  pointer: new THREE.Vector2(),
  pointerVelocity: 0,
  bubbleCenter: new THREE.Vector3(),
  bubbleRadius: 0.8,
  bubbleBase: 0.8,
  bubbleHover: 0,
  propHover: 0,
  rippleAt: -10,
  rippleDir: new THREE.Vector3(0, 0, 1),

  palmX: 0,
  palmY: 0,
};
