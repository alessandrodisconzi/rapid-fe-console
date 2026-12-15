import { fakerIT as faker } from "@faker-js/faker";
import type { components } from "@/services/api-schema";

// Seed fisso: i dati fake restano uguali tra un reload e l'altro.
faker.seed(20261124);

export { faker };

/** Genera `count` elementi con la factory data (indice 1-based come id). */
export const many = <T>(count: number, factory: (id: number) => T): T[] =>
  Array.from({ length: count }, (_, i) => factory(i + 1));

/**
 * Pagina una collezione con la stessa forma dei `CustomPagedModel*` del backend
 * (page zero-based, sort "campo,asc|desc").
 */
export const paginate = <T extends object>(
  items: T[],
  query: { get(name: string): string | null; getAll(name: string): string[] },
) => {
  const page = Number(query.get("page") ?? 0);
  const size = Number(query.get("size") ?? 20);

  const sorted = [...items];
  for (const s of [...query.getAll("sort")].reverse()) {
    const [key, dir = "asc"] = s.split(",") as [keyof T, string];
    sorted.sort((a, b) => {
      const av = a[key] as unknown as string | number;
      const bv = b[key] as unknown as string | number;
      const cmp = av < bv ? -1 : av > bv ? 1 : 0;
      return dir === "desc" ? -cmp : cmp;
    });
  }

  const pageMeta: components["schemas"]["PageMetadata"] = {
    size,
    number: page,
    totalElements: items.length,
    totalPages: Math.ceil(items.length / size),
  };

  return {
    content: sorted.slice(page * size, (page + 1) * size),
    page: pageMeta,
  };
};
