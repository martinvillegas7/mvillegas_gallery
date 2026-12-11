import type { ReactNode } from "react";

type MasonryProps<T> = {
  items: T[];
  renderItem: (item: T, index: number) => ReactNode;
  getKey: (item: T) => string;
};

// Mosaico que respeta la proporción de cada foto. Usa columnas de CSS para
// que el navegador reparta las fotos y las columnas terminen a la misma
// altura (sin huecos al final): 2 columnas en el celular, 3 en pantallas grandes.
export default function Masonry<T>({ items, renderItem, getKey }: MasonryProps<T>) {
  return (
    <div className="columns-2 lg:columns-3 gap-3 md:gap-4">
      {items.map((item, index) => (
        <div key={getKey(item)} className="mb-3 md:mb-4 break-inside-avoid">
          {renderItem(item, index)}
        </div>
      ))}
    </div>
  );
}
