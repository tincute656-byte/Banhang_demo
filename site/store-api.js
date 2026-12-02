import { supabase, supabaseConfigured } from "./supabaseClient.js";

export { supabase, supabaseConfigured };

function requireSupabase() {
  if (!supabase) throw new Error("Cửa hàng chưa kết nối Supabase.");
  return supabase;
}

export async function fetchStoreProducts() {
  const client = requireSupabase();
  const { data, error } = await client
    .from("products")
    .select("id,code,name,category,price,sizes,stock_by_size,colors,image_url,description,art,is_active,is_demo,created_at")
    .eq("is_active", true)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function sendPhoneOtp(phone) {
  const client = requireSupabase();
  return client.auth.signInWithOtp({ phone, options: { channel: "sms" } });
}

export async function verifyPhoneOtp(phone, token) {
  const client = requireSupabase();
  return client.auth.verifyOtp({ phone, token, type: "sms" });
}

export async function getAuthSession() {
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session;
}

export function onAuthStateChange(callback) {
  if (!supabase) return () => {};
  const { data } = supabase.auth.onAuthStateChange((event, session) => callback(event, session));
  return () => data.subscription.unsubscribe();
}

export async function signOut() {
  const client = requireSupabase();
  const { error } = await client.auth.signOut();
  if (error) throw error;
}

export async function saveCustomerProfile(user, phoneNumber, fullName = "", defaultAddress = "") {
  const client = requireSupabase();
  const { data, error } = await client.from("customers").upsert({
    id: user.id,
    phone_number: phoneNumber,
    full_name: fullName,
    default_address: defaultAddress,
  }, { onConflict: "id" }).select("id,phone_number,full_name,default_address").single();
  if (error) throw error;
  return data;
}

export async function fetchCustomerProfile(userId) {
  const client = requireSupabase();
  const { data, error } = await client.from("customers")
    .select("id,phone_number,full_name,default_address")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function fetchCustomerOrders(userId) {
  const client = requireSupabase();
  const { data, error } = await client.from("orders")
    .select("id,order_code,customer_phone,customer_name,shipping_address,note,items,total_amount,payment_method,status,created_at")
    .eq("customer_id", userId)
    .order("created_at", { ascending: false })
    .limit(20);
  if (error) throw error;
  return data || [];
}

export async function createStoreOrder({ orderCode, customerName, customerPhone, shippingAddress, paymentMethod, items, note }) {
  const client = requireSupabase();
  const { data, error } = await client.rpc("place_order", {
    p_customer_name: customerName,
    p_customer_phone: customerPhone,
    p_shipping_address: shippingAddress,
    p_payment_method: paymentMethod,
    p_items: items,
    p_note: note || null,
    p_order_code: orderCode || null,
  });
  if (error) throw error;
  return data;
}

export async function isStoreAdmin(userId) {
  const client = requireSupabase();
  const { data, error } = await client.from("store_admins").select("user_id").eq("user_id", userId).maybeSingle();
  if (error) throw error;
  return Boolean(data);
}

export async function fetchAdminOrders() {
  const client = requireSupabase();
  const { data, error } = await client.from("orders")
    .select("id,order_code,customer_phone,customer_name,shipping_address,note,items,total_amount,payment_method,status,created_at")
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw error;
  return data || [];
}

export async function updateStoreOrderStatus(orderId, status) {
  const client = requireSupabase();
  const { data, error } = await client.rpc("admin_update_order_status", { p_order_id: orderId, p_status: status });
  if (error) throw error;
  return data;
}

export async function fetchAdminProducts() {
  const client = requireSupabase();
  const { data, error } = await client.from("products")
    .select("id,code,name,category,price,sizes,stock_by_size,colors,image_url,description,art,is_active,is_demo,created_at")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function saveStoreProduct(product) {
  const client = requireSupabase();
  const query = product.id
    ? client.from("products").update(product).eq("id", product.id)
    : client.from("products").insert(product);
  const { data, error } = await query.select("id,code,name,category,price,sizes,stock_by_size,colors,image_url,description,art,is_active,is_demo,created_at").single();
  if (error) throw error;
  return data;
}

export async function uploadProductImage(file) {
  const client = requireSupabase();
  const extension = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const path = `${crypto.randomUUID()}.${extension}`;
  const { error } = await client.storage.from("product-images").upload(path, file, {
    cacheControl: "3600",
    contentType: file.type,
    upsert: false,
  });
  if (error) throw error;
  const { data } = client.storage.from("product-images").getPublicUrl(path);
  return data.publicUrl;
}

export function subscribeToStoreOrders(callback) {
  if (!supabase) return () => {};
  const channel = supabase.channel("admin-orders")
    .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, callback)
    .subscribe();
  return () => { supabase.removeChannel(channel); };
}
