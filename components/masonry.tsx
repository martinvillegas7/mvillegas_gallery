"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

type MasonryProps<T> = {
  items: T[];
  renderItem: (item: T, index: number) => ReactNode;
  getKey: (item: T) => string;
  // Alto / ancho de cada foto. Si no se conoce, se asume 4:3.
  getRatio?: (item: T) => number | undefined;
  // Orden estricto: cada foto va a la columna más corta en su turno, sin
  // reacomodar las últimas. Se usa en el portafolio elegido a mano y al
  // editarlo, para que arrastrar una foto la deje donde se suelta.
  strictOrder?: boolean;
};

// Reparte las fotos en columnas: cada foto va a la columna más corta en ese
// momento, así las columnas terminan casi a la misma altura y se mantiene el
// orden de /admin de izquierda a derecha. 2 columnas en celular, 3 en grande.
const TAIL = 9;

function columnsOf<T>(items: T[], count: number, getRatio?: (item: T) => number | undefined, strictOrder = false) {
  const ratio = (item: T) => (getRatio?.(item) ?? 0.75) + 0.02;
  const columns: { item: T; index: number }[][] = Array.from({ length: count }, () => []);
  const heights = new Array(count).fill(0);
  const headCount = strictOrder ? items.length : Math.max(0, items.length - TAIL);

  items.slice(0, headCount).forEach((item, index) => {
    const target = heights.indexOf(Math.min(...heights));
    columns[target].push({ item, index });
    heights[target] += ratio(item);
  });

  // Las últimas fotos se reparten probando todas las combinaciones, para que
  // las columnas terminen lo más parejas posible (sin huecos al final).
  const tail = items.slice(headCount);
  let best: number[] = [];
  let bestSpread = Infinity;
  const choice: number[] = [];
  const explore = (position: number, h: number[]) => {
    if (position === tail.length) {
      const spread = Math.max(...h) - Math.min(...h);
      if (spread < bestSpread - 1e-6) {
        bestSpread = spread;
        best = [...choice];
      }
      return;
    }
    for (let column = 0; column < count; column += 1) {
      choice[position] = column;
      h[column] += ratio(tail[position]);
      explore(position + 1, h);
      h[column] -= ratio(tail[position]);
    }
  };
  explore(0, [...heights]);
  tail.forEach((item, offset) => {
    columns[best[offset] ?? 0].push({ item, index: headCount + offset });
  });
  return columns;
}

export default function Masonry<T>({ items, renderItem, getKey, getRatio, strictOrder = false }: MasonryProps<T>) {
  // Si el servidor no supo el tamaño de alguna foto, se mide en el navegador
  // cuando carga y se vuelve a repartir, para que las columnas queden parejas.
  const container = useRef<HTMLDivElement>(null);
  const [measured, setMeasured] = useState<Record<string, number>>({});

  useEffect(() => {
    const root = container.current;
    if (!root) return;
    const record = (img: HTMLImageElement) => {
      const key = img.closest<HTMLElement>("[data-masonry-key]")?.dataset.masonryKey;
      if (!key || !img.naturalWidth || !img.naturalHeight) return;
      const real = img.naturalHeight / img.naturalWidth;
      setMeasured((current) => {
        const item = items.find((candidate) => getKey(candidate) === key);
        const known = current[key] ?? (item ? getRatio?.(item) : undefined);
        if (known !== undefined && Math.abs(known - real) / real < 0.02) return current;
        return { ...current, [key]: real };
      });
    };
    const onLoad = (event: Event) => {
      if (event.target instanceof HTMLImageElement) record(event.target);
    };
    root.querySelectorAll("img").forEach((img) => {
      if (img.complete) record(img);
    });
    root.addEventListener("load", onLoad, true);
    return () => root.removeEventListener("load", onLoad, true);
  }, [items, getKey, getRatio]);

  const ratioOf = (item: T) => measured[getKey(item)] ?? getRatio?.(item);

  return (
    <div ref={container}>
      {[2, 3].map((count) => (
        <div
          key={count}
          className={`${count === 2 ? "flex lg:hidden" : "hidden lg:flex"} gap-3 md:gap-4 items-stretch`}
        >
          {columnsOf(items, count, ratioOf, strictOrder).map((column, columnIndex) => (
            <div key={columnIndex} className="flex-1 min-w-0 flex flex-col gap-3 md:gap-4">
              {column.map(({ item, index }) => (
                // Las columnas más cortas se estiran para terminar parejas: el
                // espacio extra se reparte entre sus fotos según su alto, así
                // cada una se recorta solo un poco en los bordes.
                <div
                  key={getKey(item)}
                  data-masonry-key={getKey(item)}
                  className="masonry-fill flex min-h-0"
                  style={{ flexGrow: ratioOf(item) ?? 0.75, flexBasis: "auto" }}
                >
                  {renderItem(item, index)}
                </div>
              ))}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
