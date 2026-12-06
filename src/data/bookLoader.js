// Lazy-loader từng cuốn truyện theo nhu cầu (Code Splitting)
// Vite tự động tách mỗi file trong ./novels/*.js thành chunk riêng biệt (~100-300 KB)
// chỉ được tải về khi người dùng bấm "Đọc demo".

const novelModules = import.meta.glob('./novels/*.js');
const loadedCache = new Map();

export async function loadBookWithChapters(book) {
  if (!book) return null;
  if (Array.isArray(book.chapters) && book.chapters.length > 0) {
    return book;
  }

  const cacheKey = book.id || book._moduleKey;
  if (cacheKey && loadedCache.has(cacheKey)) {
    return { ...book, ...loadedCache.get(cacheKey) };
  }

  const moduleKey = book._moduleKey;
  const loader = moduleKey ? novelModules[moduleKey] : null;
  if (!loader) {
    return book;
  }

  const mod = await loader();
  const fullBook = (book._exportName && mod[book._exportName]) || mod.default || Object.values(mod)[0];
  if (fullBook && cacheKey) {
    loadedCache.set(cacheKey, fullBook);
  }
  return fullBook ? { ...book, ...fullBook } : book;
}
