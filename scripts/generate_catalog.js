#!/usr/bin/env node
/**
 * generate_catalog.js
 * Tạo file metadata nhẹ (src/data/booksCatalog.generated.json) từ src/data/books.js (SSOT)
 * bằng cách tách mảng chapters ra khỏi bundle chính -> giảm bundle trang chủ từ ~141 MB xuống ~1 MB.
 * Nội dung chapters của từng cuốn được Vite tách chunk và lazy-load qua bookLoader.js khi người dùng bấm Đọc demo.
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const showcaseDir = path.resolve(__dirname, '..');
const novelsDir = path.join(showcaseDir, 'src', 'data', 'novels');
const booksJsPath = path.join(showcaseDir, 'src', 'data', 'books.js');
const outPath = path.join(showcaseDir, 'src', 'data', 'booksCatalog.generated.json');

const booksContent = fs.readFileSync(booksJsPath, 'utf8');

// 1. Map tất cả import { varName } from './novels/fileStem(.js)?'
const importMap = new Map();
const importRegex = /import\s*\{\s*(\w+)\s*\}\s*from\s*['"]\.\/novels\/([^'"/]+?)(?:\.js)?['"]/g;
for (const m of booksContent.matchAll(importRegex)) {
  importMap.set(m[1], m[2] + '.js');
}

// 2. Lấy đúng thứ tự các biến trong export const BOOKS = [...]
const booksMatch = booksContent.match(/export\s+const\s+BOOKS\s*=\s*\[([\s\S]*?)\];/);
const orderedVars = [];
if (booksMatch) {
  const cleaned = booksMatch[1]
    .replace(/\/\/.*$/gm, '')
    .replace(/\/\*[\s\S]*?\*\//g, '');
  for (const token of cleaned.split(',')) {
    const varName = token.trim();
    if (varName && importMap.has(varName)) {
      orderedVars.push(varName);
    }
  }
}

const seen = new Set();
const catalog = [];

for (const varName of orderedVars) {
  if (seen.has(varName)) continue;
  seen.add(varName);

  const fileName = importMap.get(varName);
  const filePath = path.join(novelsDir, fileName);
  if (!fs.existsSync(filePath)) {
    console.warn(`[Catalog Warning] Không tìm thấy file: ${fileName}`);
    continue;
  }

  try {
    const code = fs.readFileSync(filePath, 'utf8');
    // Chuyển `export const foo = { ... };` thành `globalThis.__BOOK__ = { ... };`
    const transformed = code.replace(/^\s*export\s+(?:const|let|var)\s+\w+\s*=/m, 'globalThis.__BOOK__ =');
    const sandbox = { globalThis: {} };
    vm.runInNewContext(transformed, sandbox, { timeout: 2000 });
    const book = sandbox.globalThis.__BOOK__;
    if (!book || typeof book !== 'object') {
      console.warn(`[Catalog Warning] Module không hợp lệ: ${fileName}`);
      continue;
    }

    const demoChaptersCount = Array.isArray(book.chapters)
      ? book.chapters.length
      : (Array.isArray(book.demoChapters) ? book.demoChapters.length : 0);

    const meta = {
      id: book.id,
      title: book.title,
      originalTitle: book.originalTitle || '',
      author: book.author || 'Đang cập nhật',
      authorBio: book.authorBio || '',
      updatedAt: book.updatedAt || '03/11/2026',
      categories: Array.isArray(book.categories) ? book.categories : (book.category ? [book.category] : ['hien-thuc']),
      category: book.category || (Array.isArray(book.categories) && book.categories[0]) || 'hien-thuc',
      wordCount: book.wordCount || '',
      totalChapters: book.totalChapters || '',
      cover: book.cover || book.coverImage || '',
      awards: book.awards || '',
      description: book.description || '',
      extendedReview: book.extendedReview || '',
      tags: Array.isArray(book.tags) ? book.tags : [],
      rawWordCount: book.rawWordCount,
      rawChapters: book.rawChapters,
      price: book.price,
      priceDisplay: book.priceDisplay,
      priceTier: book.priceTier,
      demoChaptersCount,
      _moduleKey: `./novels/${fileName}`,
      _exportName: varName
    };
    catalog.push(meta);
  } catch (err) {
    console.error(`[Catalog Error] Lỗi parse ${fileName}:`, err.message);
  }
}

fs.writeFileSync(outPath, JSON.stringify(catalog), 'utf8');
const kb = (fs.statSync(outPath).size / 1024).toFixed(1);
console.log(`[Catalog] Đã tạo ${outPath} (${catalog.length} tác phẩm, ${kb} KB)`);
