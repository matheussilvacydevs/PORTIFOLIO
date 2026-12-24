'use client';

import { useEffect, useRef, useState } from 'react';
import { semMovimento, useParado } from './movimento';

type Fonte = { src: string; type: string };

const PEQUENO: Fonte[] = [
  { src: '/filme/buraco-720.av1.mp4', type: 'video/mp4; codecs="av01.0.04M.10"' },
  { src: '/filme/buraco-720.h264.mp4', type: 'video/mp4' },
];
const GRANDE: Fonte[] = [
  { src: '/filme/buraco-1280.av1.mp4', type: 'video/mp4; codecs="av01.0.08M.10"' },
  { src: '/filme/buraco-1120.h264.mp4', type: 'video/mp4' },
];

/** O buraco negro da capa: primeiro a foto, depois o filme em laço por cima. */
export function Filme() {
  const video = useRef<HTMLVideoElement>(null);
  const [fontes, setFontes] = useState<Fonte[] | null>(null);
  const [tocando, setTocando] = useState(false);
  const parado = useParado();

  useEffect(() => {
    // Quem pediu menos movimento ou economia de dados fica só com a foto.
    const rede = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (semMovimento() || rede?.saveData) return;
    setFontes(matchMedia('(max-width: 760px)').matches ? PEQUENO : GRANDE);
  }, []);

  useEffect(() => {
    const v = video.current;
    if (!v || !fontes) return;
    let visivel = true;
    const ajusta = () => {
      if (parado || !visivel) v.pause();
      else v.play().catch(() => {});
    };
    const olho = new IntersectionObserver(([x]) => {
      visivel = x.isIntersecting;
      ajusta();
    });
    olho.observe(v);
    ajusta();
    return () => olho.disconnect();
  }, [fontes, parado]);

  return (
    <>
      <div className="sombra" aria-hidden="true" />
      <div className="filme" aria-hidden="true">
      <picture>
        <source media="(max-width: 760px)" type="image/avif" srcSet="/filme/buraco-720.avif" />
        <source media="(max-width: 760px)" srcSet="/filme/buraco-720.webp" />
        <source type="image/avif" srcSet="/filme/buraco-1280.avif" />
        <img src="/filme/buraco-1280.webp" width={1280} height={960} alt="" fetchPriority="high" />
      </picture>
      {fontes && (
        <video ref={video} className={tocando ? 'tocando' : undefined} muted loop playsInline autoPlay preload="auto" disablePictureInPicture tabIndex={-1} onPlaying={() => setTocando(true)}>
          {fontes.map((f) => (
            <source key={f.src} {...f} />
          ))}
        </video>
      )}
      </div>
    </>
  );
}
