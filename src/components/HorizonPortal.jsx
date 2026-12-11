import { useEffect, useState } from 'react';

const SCENES = [
  {
    name: 'Misty mountain valleys',
    image: '/images/portal-mountains.webp',
    position: 'center',
  },
  {
    name: 'Tropical shores',
    image: '/images/portal-beach.webp',
    position: 'center',
  },
  {
    name: 'Green forest falls',
    image: '/images/portal-forest.webp',
    position: 'center',
  },
  {
    name: 'Indian heritage',
    image: '/images/portal-heritage.webp',
    position: 'center',
  },
];

export default function HorizonPortal() {
  const [activeScene, setActiveScene] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setReducedMotion(preference.matches);
    updatePreference();
    preference.addEventListener('change', updatePreference);
    return () => preference.removeEventListener('change', updatePreference);
  }, []);

  useEffect(() => {
    if (reducedMotion) return undefined;
    const timer = window.setInterval(() => {
      setActiveScene((current) => (current + 1) % SCENES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  const handlePointerMove = (event) => {
    if (reducedMotion || event.pointerType !== 'mouse') return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    event.currentTarget.querySelectorAll('[data-parallax]').forEach((layer) => {
      const depth = Number(layer.dataset.depth) || 1;
      layer.style.setProperty('--layer-x', `${x * depth * 12}px`);
      layer.style.setProperty('--layer-y', `${y * depth * 12}px`);
    });
  };

  const resetPointer = (event) => {
    event.currentTarget.querySelectorAll('[data-parallax]').forEach((layer) => {
      layer.style.setProperty('--layer-x', '0px');
      layer.style.setProperty('--layer-y', '0px');
    });
  };

  return (
    <figure className="horizon-portal-wrap">
      <div
        className="horizon-portal"
        onPointerMove={handlePointerMove}
        onPointerLeave={resetPointer}
        aria-label="A changing view through the TripZen horizon portal"
      >
        <div className="horizon-portal__halo" data-parallax data-depth="0.35" />
        <div className="horizon-portal__frame" data-parallax data-depth="0.6">
          <div className="horizon-portal__opening">
            {SCENES.map((scene, index) => (
              <div
                key={scene.name}
                className={`horizon-portal__scene ${
                  index === activeScene ? 'is-active' : ''
                }`}
                aria-hidden="true"
              >
                <img
                  src={scene.image}
                  alt=""
                  loading={index === 0 ? 'eager' : 'lazy'}
                  fetchPriority={index === 0 ? 'high' : 'auto'}
                  decoding="async"
                  style={{ objectPosition: scene.position }}
                  onError={(event) => {
                    event.currentTarget.style.visibility = 'hidden';
                  }}
                  data-parallax
                  data-depth={index === activeScene ? '1.2' : '0.8'}
                />
              </div>
            ))}
            <div className="horizon-portal__shade" />
            <div className="horizon-portal__caption" aria-live="off">
              <span className="horizon-portal__caption-index">
                0{activeScene + 1} <span aria-hidden="true">/</span> 04
              </span>
              <span>{SCENES[activeScene].name}</span>
            </div>
            <div
              className="horizon-portal__scene-controls"
              role="group"
              aria-label="Choose a portal scene"
            >
              {SCENES.map((scene, index) => (
                <button
                  key={scene.name}
                  type="button"
                  onClick={() => setActiveScene(index)}
                  aria-label={`Show ${scene.name}`}
                  aria-pressed={index === activeScene}
                  className={`horizon-portal__scene-button ${
                    index === activeScene ? 'is-active' : ''
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="horizon-portal__floor" aria-hidden="true" />
      </div>
      <p className="mt-4 text-center text-xs tracking-[0.12em] text-[#64705E]">
        A wider view is just beyond the familiar
      </p>
    </figure>
  );
}
