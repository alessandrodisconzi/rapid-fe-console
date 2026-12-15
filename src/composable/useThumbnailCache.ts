import { openDB } from "idb";

const dbPromise = openDB("thumbnails", 1, {
  upgrade(db) {
    db.createObjectStore("thumbs", { keyPath: "id" });
  },
});

export const useThumbnailCache = () => {
  const getThumb = async (docId: number) => {
    const db = await dbPromise;
    let thumb = await db.get("thumbs", docId);
    if (!thumb) {
      const { data, error } = await apiClient.GET(
        "/api/v1/documenti/{id}/thumbnail",
        {
          params: { path: { id: docId } },
          parseAs: "blob",
        },
      );
      if (error || !data) {
        return;
      }

      thumb = { id: docId, blob: data, timestamp: Date.now() };
      await db.put("thumbs", thumb);
    }
    return URL.createObjectURL(thumb.blob);
  };

  const clearOldThumb = async (maxAge: number = 7 * 24 * 60 * 60 * 1000) => {
    const db = await dbPromise;
    const tx = db.transaction("thumbs", "readwrite");
    const store = tx.objectStore("thumbs");

    const cursor = await store.openCursor();
    if (cursor) {
      do {
        const item = cursor.value;
        if (Date.now() - item.timestamp > maxAge) {
          await cursor.delete();
        }
      } while (await cursor.continue());
    }
  };

  return { getThumb, clearOldThumb };
};
