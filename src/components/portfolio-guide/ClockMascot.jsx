import { useEffect, useRef } from 'react';
import { OrthographicCamera, Scene, WebGLRenderer } from 'three';
import { createClockRig } from './clockRig';

export default function ClockMascot({ pose, animateMouth, faceScreen, readViseme, onFallback }) {
  const canvasRef = useRef(null);
  const playback = useRef({ pose, animateMouth, faceScreen, refresh: null });

  useEffect(() => {
    const settings = playback.current;
    settings.pose = pose;
    settings.animateMouth = animateMouth;
    settings.faceScreen = faceScreen;
    settings.refresh?.();
  }, [pose, animateMouth, faceScreen]);

  useEffect(() => {
    const canvas = canvasRef.current;
    let renderer;
    try {
      const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
      if (!context) {
        onFallback(true);
        return;
      }
      renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
    } catch {
      onFallback(true);
      return;
    }

    const settings = playback.current;
    const scene = new Scene();
    const actor = canvas.closest('.clock-guide-actor');
    const turn = canvas.parentElement.querySelector('.minute-pirouette-turn');
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 20);
    camera.position.set(0, -0.21, 6);
    const color = getComputedStyle(canvas).getPropertyValue('--minute-orange').trim();
    const rig = createClockRig(scene, color);
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointer = { x: 0, y: 0 };
    let aspect = 1;
    let visible = false;
    let frame = 0;
    let previous = 0;
    let lost = false;

    const render = (now) => {
      frame = 0;
      if (!visible || document.hidden || lost) return;
      const contactPhase = actor?.dataset.contactPhase;
      if (contactPhase === 'away') {
        previous = 0;
        frame = requestAnimationFrame(render);
        return;
      }

      // Reduced motion keeps the body still while speech can still move the mouth.
      const still = preference.matches;
      const dt = previous ? Math.min(0.05, (now - previous) / 1000) : 1 / 60;
      previous = now;
      const travelPose = actor?.dataset.pose;
      const turning = contactPhase === 'departing' || contactPhase === 'returning';
      let physicalPose = settings.pose;
      if (contactPhase === 'excited') physicalPose = 'celebrate';
      else if (turning) physicalPose = 'fly';
      else if (travelPose === 'fly' && physicalPose !== 'happy') physicalPose = actor?.dataset.interrupted ? 'dash' : 'fly';
      const transform = turning ? getComputedStyle(turn).transform : 'none';
      const matrix = transform === 'none' ? null : new DOMMatrixReadOnly(transform);
      const turnAngle = matrix ? Math.atan2(matrix.m31, matrix.m11) : 0;
      // Sample the real playback time so seeking, buffering and interrupts stay in step.
      const viseme = settings.animateMouth ? readViseme() : null;
      if (settings.faceScreen) clearPointer();
      rig.update(now / 1000, dt, physicalPose, pointer, still, viseme, settings.faceScreen, turnAngle);
      renderer.render(scene, camera);
      canvas.dataset.ready = 'true';
      if (!still || settings.animateMouth) frame = requestAnimationFrame(render);
    };

    const refresh = () => {
      cancelAnimationFrame(frame);
      previous = 0;
      frame = visible && !document.hidden && !lost ? requestAnimationFrame(render) : 0;
    };

    const resize = () => {
      const { clientWidth: width, clientHeight: height } = canvas;
      visible = width > 0 && height > 0;
      if (visible) {
        aspect = width / height;
        const halfHeight = Math.max(1.45, 1.55 / aspect);
        camera.top = halfHeight;
        camera.bottom = -halfHeight;
        camera.left = -halfHeight * aspect;
        camera.right = halfHeight * aspect;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
        renderer.setSize(width, height, false);
      }
      refresh();
    };

    const move = (event) => {
      if (event.pointerType === 'touch' || preference.matches || settings.faceScreen) return;
      const bounds = canvas.getBoundingClientRect();
      const clamp = (value) => Math.max(-1, Math.min(1, value));
      pointer.x = clamp((event.clientX - bounds.left - bounds.width / 2) / 330);
      pointer.y = clamp((bounds.top + bounds.height / 2 - event.clientY) / 260);
    };
    const clearPointer = () => {
      pointer.x = 0;
      pointer.y = 0;
    };
    const onContextLost = (event) => {
      event.preventDefault();
      lost = true;
      delete canvas.dataset.ready;
      onFallback(true);
      refresh();
    };
    const onContextRestored = () => {
      lost = false;
      refresh();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('blur', clearPointer);
    document.addEventListener('visibilitychange', refresh);
    preference.addEventListener('change', refresh);
    settings.refresh = refresh;
    resize();

    return () => {
      settings.refresh = null;
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('blur', clearPointer);
      document.removeEventListener('visibilitychange', refresh);
      preference.removeEventListener('change', refresh);
      delete canvas.dataset.ready;
      rig.dispose();
      renderer.dispose();
    };
  }, [onFallback, readViseme]);

  return <canvas ref={canvasRef} className="clock-guide-canvas" aria-hidden="true" />;
}
