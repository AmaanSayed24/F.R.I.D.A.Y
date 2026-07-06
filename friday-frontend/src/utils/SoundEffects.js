"use client";

// Simple synthesized Web Audio API sound generator for Stark-tech UI feedback (Disabled by user request)
class SoundEffects {
  constructor() {
    this.ctx = null;
    this.enabled = false;
  }

  init() {
    return;
  }

  toggle(enabled) {
    this.enabled = false;
  }

  playClick() {
    return;
  }

  playLaunch() {
    return;
  }

  playScan() {
    return;
  }

  playStateChange(status) {
    return;
  }
}

const soundFX = new SoundEffects();
export default soundFX;
