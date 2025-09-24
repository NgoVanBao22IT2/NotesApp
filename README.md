# Notes App

Ứng dụng ghi chú đơn giản hỗ trợ Markdown và hoạt động offline.

## Tính năng

- ✅ Tạo, chỉnh sửa, xóa ghi chú
- ✅ Hỗ trợ Markdown cơ bản
- ✅ Xem trước Markdown
- ✅ Tìm kiếm ghi chú
- ✅ Hoạt động offline
- ✅ Lưu trữ local
- ✅ PWA (Progressive Web App)
- ✅ Keyboard shortcuts

## Cài đặt và chạy

1. **Cài đặt dependencies:**

   ```bash
   npm install
   ```

2. **Chạy development server:**

   ```bash
   npm start
   ```

   hoặc

   ```bash
   npm run dev
   ```

3. **Mở trình duyệt tại:** http://localhost:3000

## Keyboard Shortcuts

- `Ctrl + S` - Lưu ghi chú
- `Ctrl + N` - Tạo ghi chú mới
- `Ctrl + P` - Xem trước Markdown

## Markdown hỗ trợ

- Headers: `# ## ###`
- Bold: `**text**` hoặc `__text__`
- Italic: `*text*` hoặc `_text_`
- Code: `` `code` ``
- Links: `[text](url)`
- Lists: `* item` hoặc `1. item`
- Blockquotes: `> quote`

## Cấu trúc project

```
d:\NotesApp\
├── index.html          # Main HTML file
├── styles.css          # CSS styles
├── app.js             # Main application logic
├── markdown-parser.js  # Markdown parsing
├── sw.js              # Service Worker
├── manifest.json      # PWA manifest
├── package.json       # NPM configuration
└── README.md          # This file
```

## Offline Support

Ứng dụng sử dụng Service Worker để cache assets và localStorage để lưu dữ liệu, cho phép hoạt động hoàn toàn offline.
