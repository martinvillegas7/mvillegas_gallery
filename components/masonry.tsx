import type { ReactNode } from "react";

type MasonryProps<T> = {
  items: T[];
  renderItem: (item: T, index: number) => ReactNode;
  getKey: (item: T) => string;
};

// Mosaico que respeta la proporción de cada foto y mantiene el orden de
// /admin de izquierda a derecha: 2 columnas en el celular, 3 en pantallas
// grandes. Cada foto va a la columna (índice % columnas).
function columnsOf<T>(items: T[], count: number) {
  const columns: { item: T; index: number }[][] = Array.from({ length: count }, () => []);
  items.forEach((item, index) => columns[index % count].push({ item, index }));
  return columns;
}

export default function Masonry<T>({ items, renderItem, getKey }: MasonryProps<T>) {
  return (
    <>
      {[2, 3].map((count) => (
        <div
          key={count}
          className={`${count === 2 ? "flex lg:hidden" : "hidden lg:flex"} gap-3 md:gap-4 items-start`}
        >
          {columnsOf(items, count).map((column, columnIndex) => (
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
