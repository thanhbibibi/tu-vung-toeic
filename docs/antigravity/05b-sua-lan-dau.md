# Đề bài 05b: Sửa lần kiểm tra đầu (code, nhỏ)

Sửa một lỗi tìm thấy khi review đề 05. Chỉ một task, một commit.

## Chuẩn bị
1. Trong `~/Documents/tu-vung-toeic`, đang ở nhánh `kiem-tra-tuan` và `git status` sạch. **Không tạo nhánh mới.**
2. Đọc:
   - spec, mục 4.1 (đã sửa): `docs/superpowers/specs/2026-12-09-kiem-tra-tuan-design.md`
   - kế hoạch, **Task 4** ở cuối file: `docs/superpowers/plans/2026-12-09-kiem-tra-tuan.md`

## Cách làm
- Làm đúng các bước của Task 4: sửa test trước, chạy để thấy fail, rồi mới sửa code. Giá trị trong test phải giữ nguyên như kế hoạch.
- Xong thì chạy `npm run bump` rồi `npm test`, kết quả phải là `fail 0`. Làm 2 bước "Kiểm tay", rồi commit với đúng tên `fix(kiem-tra): lần kiểm tra đầu lấy mọi từ đã học`.
- Nếu có chỗ mâu thuẫn, dừng lại và ghi lý do vào báo cáo. Không tự đổi thiết kế.

## Không được
- Push, deploy, hay đổi `main`.
- Sửa file nào ngoài `js/weekcheck.js`, `js/screens/check.js`, `tests/weekcheck.test.js`, `sw.js` (do `npm run bump`) và file báo cáo.
- Chạy `http.server` ở thư mục home. Luôn dùng `--directory ~/Documents/tu-vung-toeic`.

## Báo cáo
Viết `docs/antigravity/05b-bao-cao.md` và commit cùng task. Ghi:
- dòng tổng kết của `npm test`;
- kết quả 2 bước kiểm tay;
- chỗ đã phải tự quyết hoặc còn chưa chắc.
