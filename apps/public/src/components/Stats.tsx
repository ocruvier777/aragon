"use client";

import { useEffect, useRef, useState } from "react";

const stats = [
  { value: 50, prefix: "+", suffix: "", label: "Envíos completados" },
  { value: 4, prefix: "", suffix: "", label: "Unidades disponibles" },
  { value: 0, prefix: "", suffix: "", label: "Cobertura nacional", text: "Nacional" },
  { value: 24, prefix: "", suffix: "/7", label: "Rastreo GPS" },
];

function AnimatedCounter({
  target,
  prefix,
  suffix,
  text,
  started,
}: {
  target: number;
  prefix: string;
  suffix: string;
  text?: string;
  started: boolean;
}) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!started || text) return;
    const duration = 2000;
    const steps = 60;
    const increment = target / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, [started, target, text]);

  return (
    <span className="font-heading text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
      {text ? text : `${prefix}${count}${suffix}`}
    </span>
  );
}

export default function Stats() {
  const ref = useRef<HTMLDivElement>(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={ref} className="bg-aragon-blue py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <AnimatedCounter
                target={stat.value}
                prefix={stat.prefix}
                suffix={stat.suffix}
                text={stat.text}
                started={started}
              />
              <p className="mt-2 text-sm text-aragon-silver-light sm:text-base">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
