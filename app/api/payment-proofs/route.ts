import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");

  let query = supabase
    .from("payment_proofs")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (status) {
    query = query.eq("status", status);
  }

  const { data } = await query;

  return NextResponse.json({ payment_proofs: data });
}

export async function POST(req: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const {
    customer_identifier,
    customer_name,
    proof_image_url,
    purchase_details,
    amount,
    customer_profile_id,
  } = await req.json();

  const { data, error } = await supabase
    .from("payment_proofs")
    .insert({
      user_id: user.id,
      customer_identifier,
      customer_name,
      proof_image_url,
      purchase_details,
      amount,
      customer_profile_id,
      status: "pending",
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ payment_proof: data });
}

export async function PUT(req: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id, status, rejection_reason } = await req.json();

  if (!["accepted", "rejected"].includes(status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  // First get the proof data before updating
  const { data: existingProof } = await supabase
    .from("payment_proofs")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (!existingProof) {
    return NextResponse.json({ error: "Payment proof not found" }, { status: 404 });
  }

  const { data, error } = await supabase
    .from("payment_proofs")
    .update({
      status,
      rejection_reason: status === "rejected" ? rejection_reason : null,
    })
    .eq("id", id)
    .eq("user_id", user.id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Si es aceptado, actualizar el perfil del cliente
  if (status === "accepted") {
    // Buscar o crear el perfil del cliente
    const { data: existingProfile } = await supabase
      .from("customer_profiles")
      .select("*")
      .eq("user_id", user.id)
      .eq("customer_identifier", existingProof.customer_identifier)
      .maybeSingle();

    if (existingProfile) {
      await supabase
        .from("customer_profiles")
        .update({
          total_purchases: existingProfile.total_purchases + 1,
          total_spent: existingProfile.total_spent + existingProof.amount,
          last_purchase_date: new Date().toISOString(),
        })
        .eq("id", existingProfile.id);
    } else {
      await supabase.from("customer_profiles").insert({
        user_id: user.id,
        customer_identifier: existingProof.customer_identifier,
        customer_name: existingProof.customer_name,
        total_purchases: 1,
        total_spent: existingProof.amount,
        last_purchase_date: new Date().toISOString(),
      });
    }
  }

  return NextResponse.json({ payment_proof: data });
}

export async function DELETE(req: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "Missing payment proof id" }, { status: 400 });
  }

  const { error } = await supabase
    .from("payment_proofs")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
