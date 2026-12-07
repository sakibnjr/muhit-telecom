import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { supabaseServer } from "@/lib/supabaseServer";
import { getSiteConfig } from "@/lib/siteConfig";
import { PRODUCTS_CACHE_TAG } from "@/lib/products";

interface IncomingOrderItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  image?: string;
}

interface CreateOrderBody {
  customerName?: string;
  phone?: string;
  altPhone?: string;
  address?: string;
  district?: string;
  deliveryType?: "store_pickup" | "local_hili" | "courier_cod";
  paymentMethod?: "cod" | "bkash" | "store_pay";
  notes?: string;
  items?: IncomingOrderItem[];
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as CreateOrderBody;

    const customerName = body.customerName?.trim() || "";
    const phone = body.phone?.trim() || "";
    const address = body.address?.trim() || "";
    const district = body.district?.trim() || "Dinajpur";
    const deliveryType =
      body.deliveryType === "store_pickup" ||
      body.deliveryType === "local_hili" ||
      body.deliveryType === "courier_cod"
        ? body.deliveryType
        : "courier_cod";
    const paymentMethod =
      body.paymentMethod === "cod" ||
      body.paymentMethod === "bkash" ||
      body.paymentMethod === "store_pay"
        ? body.paymentMethod
        : "cod";
    const items = Array.isArray(body.items) ? body.items : [];

    if (!customerName || !phone || !address || items.length === 0) {
      return NextResponse.json(
        { error: "Customer name, phone, address, and at least one item are required." },
        { status: 400 },
      );
    }

    const subtotal = items.reduce(
      (sum, item) => sum + (Number(item.price) || 0) * Math.max(1, Number(item.quantity) || 1),
      0,
    );
    const siteConfig = await getSiteConfig();
    const deliveryFee = siteConfig.deliveryFees[deliveryType] ?? 0;
    const totalAmount = subtotal + deliveryFee;
    const orderId = `MT-${Date.now().toString().slice(-6)}-${Math.floor(10 + Math.random() * 90)}`;
    const now = new Date().toISOString();

    const { error: orderError } = await supabaseServer.from("orders").insert({
      id: orderId,
      customer_name: customerName,
      phone,
      alt_phone: body.altPhone?.trim() || null,
      address,
      district,
      delivery_type: deliveryType,
      payment_method: paymentMethod,
      payment_status: "Unpaid",
      status: "Pending",
      notes: body.notes?.trim() || null,
      subtotal,
      delivery_fee: deliveryFee,
      total_amount: totalAmount,
      created_at: now,
      updated_at: now,
    });

    if (orderError) {
      console.error("Failed to insert order:", orderError.message);
      return NextResponse.json(
        { error: orderError.message || "Failed to place order." },
        { status: 500 },
      );
    }

    const orderItemsRows = items.map((item, idx) => ({
      id: `${orderId}-item-${idx + 1}`,
      order_id: orderId,
      product_id: item.productId || null,
      product_name: item.productName,
      price: Number(item.price) || 0,
      quantity: Math.max(1, Number(item.quantity) || 1),
      image: item.image || null,
    }));

    const { error: itemsError } = await supabaseServer
      .from("order_items")
      .insert(orderItemsRows);

    if (itemsError) {
      console.error("Failed to insert order_items:", itemsError.message);
    }

    // Best-effort stock decrement for ordered products
    for (const item of items) {
      if (!item.productId) continue;
      const qty = Math.max(1, Number(item.quantity) || 1);
      const { data: prod } = await supabaseServer
        .from("products")
        .select("stock")
        .eq("id", item.productId)
        .maybeSingle();

      if (prod && typeof prod.stock === "number") {
        await supabaseServer
          .from("products")
          .update({
            stock: Math.max(0, prod.stock - qty),
            updated_at: now,
          })
          .eq("id", item.productId);
      }
    }

    revalidateTag(PRODUCTS_CACHE_TAG, { expire: 0 });

    return NextResponse.json(
      {
        orderId,
        status: "Pending",
        subtotal,
        deliveryFee,
        totalAmount,
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("POST /api/orders error:", err);
    return NextResponse.json(
      { error: "Unable to process your order right now." },
      { status: 500 },
    );
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim();
  if (!q) {
    return NextResponse.json({ error: "Provide an order ID or phone number." }, { status: 400 });
  }

  try {
    // First try exact order ID match, then phone match
    let { data, error } = await supabaseServer
      .from("orders")
      .select("*, order_items(*)")
      .ilike("id", q)
      .order("created_at", { ascending: false })
      .limit(1);

    if (!error && (!data || data.length === 0)) {
      const phoneQuery = await supabaseServer
        .from("orders")
        .select("*, order_items(*)")
        .ilike("phone", `%${q}%`)
        .order("created_at", { ascending: false })
        .limit(1);
      data = phoneQuery.data;
      error = phoneQuery.error;
    }

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (!data || data.length === 0) {
      return NextResponse.json({ order: null }, { status: 404 });
    }

    const o = data[0];
    return NextResponse.json({
      order: {
        id: o.id,
        customerName: o.customer_name,
        phone: o.phone,
        address: o.address,
        district: o.district,
        deliveryType: o.delivery_type,
        paymentMethod: o.payment_method,
        paymentStatus: o.payment_status,
        status: o.status || "Pending",
        subtotal: Number(o.subtotal) || 0,
        deliveryFee: Number(o.delivery_fee) || 0,
        totalAmount: Number(o.total_amount) || 0,
        createdAt: o.created_at,
        items: (o.order_items || []).map(
          (item: { id: string; product_name: string; price: number; quantity: number; image?: string }) => ({
            id: item.id,
            name: item.product_name,
            price: Number(item.price) || 0,
            quantity: Number(item.quantity) || 1,
            image: item.image || undefined,
          }),
        ),
      },
    });
  } catch (err) {
    console.error("GET /api/orders error:", err);
    return NextResponse.json({ error: "Failed to look up order." }, { status: 500 });
  }
}
