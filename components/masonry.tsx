import type { ReactNode } from "react";

type MasonryProps<T> = {
  items: T[];
  renderItem: (item: T, index: number) => ReactNode;
  getKey: (item: T) => string;
  // Alto / ancho de cada foto. Si no se conoce, se asume 4:3.
  getRatio?: (item: T) => number | undefined;
};

// Reparte las fotos en columnas: cada foto va a la columna más corta en ese
// momento, así las columnas terminan casi a la misma altura y se mantiene el
// orden de /admin de izquierda a derecha. 2 columnas en celular, 3 en grande.
function columnsOf<T>(items: T[], count: number, getRatio?: (item: T) => number | undefined) {
  const columns: { item: T; index: number }[][] = Array.from({ length: count }, () => []);
  const heights = new Array(count).fill(0);
  items.forEach((item, index) => {
    const target = heights.indexOf(Math.min(...heights));
    columns[target].push({ item, index });
    heights[target] += (getRatio?.(item) ?? 0.75) + 0.02;
  });
  return columns;
}

export default function Masonry<T>({ items, renderItem, getKey, getRatio }: MasonryProps<T>) {
  return (
    <>
      {[2, 3].map((count) => (
        <div
          key={count}
          className={`${count === 2 ? "flex lg:hidden" : "hidden lg:flex"} gap-3 md:gap-4 items-start`}
        >
          {columnsOf(items, count, getRatio).map((column, columnIndex) => (
            <div key={columnIndex} className="flex-1 min-w-0 flex flex-col gap-3 md:gap-4">
              {column.map(({ item, index }) => (
                <div key={getKey(item)}>{renderItem(item, index)}</div>
              ))}
            </div>
          ))}
        </div>
      ))}
    </>
  );
}
