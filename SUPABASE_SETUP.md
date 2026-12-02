# Kết nối Supabase cho Xuan Tin

Website dùng Supabase Postgres để lưu catalog, khách hàng và đơn hàng; Supabase Auth gửi mã SMS; Supabase Storage giữ ảnh sản phẩm. Nếu mất kết nối, checkout giữ một bản nháp trên thiết bị và ghi rõ đơn chưa được gửi đến shop.

## 1. Tạo project Supabase

1. Vào [Supabase](https://supabase.com/) và tạo một project mới. Lưu thông tin đăng nhập project ở nơi riêng tư.
2. Mở **Project Settings → API** (hoặc **API Keys**) và ghi lại **Project URL** cùng **publishable key** (khóa public `anon` cũ cũng được).
3. Chỉ dùng khóa public ở trình duyệt. **Không đưa `service_role`, secret key, database password hoặc access token vào file `VITE_*`, GitHub hay mã website.** Quyền truy cập được giới hạn bằng RLS và các hàm database.

## 2. Tạo bảng và chính sách bảo mật

1. Trong project, mở **SQL Editor → New query**.
2. Sao chép toàn bộ nội dung [`supabase/schema.sql`](supabase/schema.sql) rồi bấm **Run**.
3. Kiểm tra ở **Table Editor**: `products`, `customers`, `store_admins`, `orders` đã được tạo. Năm sản phẩm mẫu sẽ xuất hiện với trạng thái demo và không thể đặt thành đơn thật.
4. Bucket `product-images` sẽ được tạo trong Storage. Ảnh được công khai để xem; chỉ tài khoản quản trị được tải lên, thay hoặc xóa ảnh.

Nếu project đã chạy schema cũ, chạy lại toàn bộ file để cập nhật hàm ghi đơn nhận mã đơn được tạo khi thanh toán. Script có thể chạy lại: các sản phẩm demo chỉ thêm khi chưa có mã tương ứng, tránh ghi đè catalog đã chỉnh sửa.

## 3. Bật đăng nhập bằng mã SMS

1. Vào **Authentication → Sign In / Providers → Phone** và bật Phone provider.
2. Cấu hình nhà cung cấp SMS theo hướng dẫn của Supabase. Thử nghiệm SMS có thể cần tài khoản/chi phí riêng của nhà cung cấp; hãy nhờ phụ huynh/người giám hộ hỗ trợ phần tài khoản và thanh toán dịch vụ nếu cần.
3. Trong **Authentication → URL Configuration**, thêm domain website Vercel vào Site URL / Redirect URLs nếu dashboard yêu cầu.
4. Đặt giới hạn gửi mã phù hợp; có thể bật CAPTCHA/rate limit để hạn chế gửi SMS tự động.

Khi website chưa có thông tin Supabase, đăng nhập demo dùng mã `123456`. Sau khi kết nối Supabase, demo OTP tự tắt và website chỉ chấp nhận mã SMS thật.

## 4. Cấp quyền quản trị cho chủ shop

1. Mở website đã kết nối Supabase, vào **Tài khoản**, nhập số Việt Nam của chủ shop và hoàn tất xác nhận SMS lần đầu.
2. Trong Supabase **SQL Editor**, thay `+84900000000` dưới đây bằng đúng số dạng quốc tế của tài khoản vừa đăng nhập (ví dụ số quốc gia `0...` đổi thành `+84...`):

```sql
insert into public.store_admins (user_id)
select id from auth.users where phone = '+84900000000'
on conflict (user_id) do nothing;
```

3. Mở `https://TEN-MIEN-CUA-BAN/#admin` và đăng nhập bằng số vừa cấp quyền. Dashboard cho phép xem/cập nhật đơn, quản lý giá/tồn kho/hiển thị sản phẩm và tải ảnh.

Không có PIN quản trị lưu trong JavaScript. Quyền admin được kiểm tra trong Postgres qua RLS; chỉ thêm tài khoản mà shop thực sự tin cậy.

## 5. Khai báo biến môi trường ở Vercel

1. Mở project ở Vercel → **Settings → Environment Variables**.
2. Thêm hai biến sau cho **Production**, và thêm cho Preview nếu cần:

| Key | Value |
| --- | --- |
| `VITE_SUPABASE_URL` | Project URL trong Supabase |
| `VITE_SUPABASE_ANON_KEY` | Publishable key / public `anon` key |
| `VITE_VIETQR_BANK_ID` | Mã BIN ngân hàng của tài khoản shop (tùy chọn) |
| `VITE_VIETQR_ACCOUNT_NO` | Số tài khoản shop dùng để nhận chuyển khoản (tùy chọn) |
| `VITE_VIETQR_ACCOUNT_NAME` | Tên chủ tài khoản, viết đúng như ngân hàng (tùy chọn) |

3. **Redeploy** deployment mới nhất để Vite đóng gói các biến ở thời điểm build. Biến `VITE_*` có thể xem được từ trình duyệt nên tuyệt đối không dùng secret/service-role key.
4. Tại project Supabase, bật Phone Auth và kiểm tra URL domain Vercel trước khi thử đăng nhập.

Ba biến VietQR là thông tin nhận tiền sẽ được hiển thị công khai trong trang thanh toán; chỉ điền tài khoản của shop. Khi đủ cả ba biến, website tạo QR chuyển khoản theo số tiền hàng và mã đơn (phí giao chưa gồm). Nếu để trống, khách vẫn có thể chọn chuyển khoản nhưng trang sẽ nhắc shop xác nhận thông tin qua Zalo trước; không có tài khoản mẫu được điền sẵn.

Để chạy tại máy, sao chép `.env.example` thành `.env.local`, điền hai giá trị Supabase. Muốn hiển thị VietQR thì thêm ba giá trị ngân hàng của shop, sau đó chạy:

```powershell
npm ci
npm run dev
```

## 6. Thêm sản phẩm và thử đơn hàng

1. Đăng nhập tài khoản admin, mở `#admin`, nhập mã, tên, danh mục, giá VND, size, tồn kho theo size dạng JSON (ví dụ `{"S": 5, "M": 8}`), màu dạng JSON (ví dụ `[{"name":"Ink","hex":"#191a18"}]`) và ảnh URL HTTPS hoặc tải ảnh JPG/PNG/WebP tối đa 5 MB.
2. Đơn thật chỉ tạo khi catalog có sản phẩm không phải demo, đủ tồn kho, khách đã xác thực số điện thoại Việt Nam và chọn COD hoặc chuyển khoản. Checkout gửi OTP SMS nếu số nhập chưa được xác thực.
3. Nếu đang offline, website lưu bản nháp trong trình duyệt và hiển thị trạng thái **chưa gửi đến shop**; bản nháp không giảm tồn kho và không nên được thanh toán. Khi Supabase hoạt động, place_order xác minh tài khoản/số điện thoại, kiểm tra giá và tồn kho trong database, khóa tồn kho trong transaction và lưu đơn trước khi trả mã xác nhận.
4. Catalog mẫu ban đầu có `is_demo = true`, tồn kho rỗng và được khóa khỏi đặt hàng thật. Hãy cập nhật hoặc thêm sản phẩm thật trong admin trước khi nhận đơn.

## Phạm vi hiện tại

- Website không tích hợp cổng thanh toán và không tự thu tiền. COD/chuyển khoản là phương thức ghi vào đơn; QR VietQR (nếu shop cấu hình) tạo lệnh chuyển khoản đúng số tiền hàng, nhưng shop vẫn xác nhận tồn kho, phí giao và tổng tiền trước khi khách thanh toán.
- Cấu hình Vercel/Supabase cần được nhập trong dashboard bằng tài khoản của chủ project; website không chứa thông tin project riêng của bạn cho tới khi cài đặt xong.
