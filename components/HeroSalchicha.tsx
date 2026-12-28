"use client";
import { useState } from "react";
import { hexDe } from "@/lib/producto";

const PELO = "#7a4526";
const SOMBRA = "#5f3319";
const COLLARES = ["Rosa", "Azul", "Rojo", "Blanco"];

export function HeroSalchicha() {
  const [color, setColor] = useState(COLLARES[0]);
  return (
    <div>
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-5 pb-3 md:px-8" role="group" aria-label="Color del collar">
        <span className="text-sm font-medium">Cambiale el collar</span>
        {COLLARES.map((c) => (
          <button
            key={c}
            type="button"
            aria-label={c}
            aria-pressed={c === color}
            onClick={() => setColor(c)}
            className="size-8 rounded-full border-2 border-white outline-2 outline-transparent aria-pressed:outline-tinta"
            style={{ background: hexDe(c) }}
          />
        ))}
      </div>
      {/* Las patas y la cabeza miden siempre lo mismo; el cuerpo se estira con la pantalla. */}
      <div aria-hidden className="flex h-36 border-b-[10px] border-tinta px-3 sm:h-48 md:h-60 md:px-10">
        <svg viewBox="0 0 120 180" className="h-full w-auto flex-none">
          <path className="cola" d="M42 100C20 92 10 72 12 44" fill="none" stroke={PELO} strokeWidth="13" strokeLinecap="round" />
          <rect x="84" y="118" width="24" height="62" rx="11" fill={SOMBRA} />
          <path d="M121 78H76c-28 0-46 16-46 40 0 20 14 28 34 28h57z" fill={PELO} />
          <path d="M42 120h32v49c0 7-5 11-11 11h-9c-7 0-10-5-9-11z" fill={PELO} />
        </svg>
        <div className="-mx-px flex-1">
          <div className="mt-[calc(9rem*.433-4px)] h-[38%] sm:mt-[calc(12rem*.433-4px)] md:mt-[calc(15rem*.433-4px)]" style={{ background: PELO }} />
        </div>
        <svg viewBox="0 0 200 180" className="h-full w-auto flex-none">
          <rect x="18" y="118" width="24" height="62" rx="11" fill={SOMBRA} />
          <path d="M-1 78h36c20 0 28-14 36-32l44 18c-4 42-14 82-58 82H-1z" fill={PELO} />
          <path d="M46 120h32v49c0 7-5 11-11 11h-9c-7 0-12-5-12-11z" fill={PELO} />
          <path d="M66 46c4-26 28-38 52-34 18 3 28 14 38 24l30 12c12 5 10 24-4 26-30 6-60 6-84-2-20-6-34-12-32-26z" fill={PELO} />
          <path d="m58 66 50 21" stroke={hexDe(color)} strokeWidth="15" strokeLinecap="round" />
          <circle cx="92" cy="98" r="10" fill="#ffcf33" stroke="#0f3327" strokeWidth="3" />
          <path d="M92 18C68 16 54 38 56 66c2 22 26 24 34 6 6-16 18-26 18-38 0-10-6-16-16-16z" fill={SOMBRA} />
          <circle cx="134" cy="36" r="5.5" fill="#12201c" /><circle cx="136" cy="34" r="1.8" fill="#fff" />
          <ellipse cx="188" cy="52" rx="10" ry="8" fill="#12201c" />
          <path d="M184 68c-12 3-24 3-34-1" fill="none" stroke="#12201c" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
}
