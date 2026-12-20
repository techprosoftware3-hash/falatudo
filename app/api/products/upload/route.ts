import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import * as XLSX from "xlsx";

export async function POST(req: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Leer el archivo Excel
    const arrayBuffer = await file.arrayBuffer();
    const workbook = XLSX.read(arrayBuffer, { type: "array" });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(sheet);

    // Validar que los datos tengan las columnas requeridas
    const products: Array<{
      name: string;
      color?: string;
      size?: string;
      model?: string;
      price?: number;
      description?: string;
      expiration_date?: string;
      image_url?: string;
    }> = [];

    for (const row of data as Record<string, unknown>[]) {
      const name = row["nombre"] || row["Nombre"] || row["NAME"];
      if (!name || typeof name !== "string") continue; // Saltar filas sin nombre

      const getValue = (keys: string[]) => {
        for (const key of keys) {
          const val = row[key];
          if (val !== undefined && val !== null && val !== "") {
            return String(val);
          }
        }
        return null;
      };

      products.push({
        name: String(name),
        color: getValue(["color", "Color", "COLOR"]),
        size: getValue(["tamaño", "talla", "Size", "SIZE"]),
        model: getValue(["modelo", "Model", "MODEL"]),
        price: getValue(["precio", "Price", "PRICE"]) ? Number(getValue(["precio", "Price", "PRICE"])) : null,
        description: getValue(["descripcion", "Description", "DESCRIPTION"]),
        expiration_date: getValue(["fecha de vencimiento", "fecha_vencimiento", "expiration_date"]),
        image_url: getValue(["foto", "imagen", "image", "image_url", "link_foto", "foto_url"]),
      });
    }

    if (products.length === 0) {
      return NextResponse.json({ error: "No valid products found in Excel" }, { status: 400 });
    }

    // Guardar productos en la base de datos
    const service = createServiceClient();

    // Primero eliminar productos existentes del usuario (opcional, descomentar si quieres reemplazar)
    // await service.from("products").delete().eq("user_id", user.id);

    // Insertar nuevos productos
    const { error } = await service.from("products").insert(
      products.map((p) => ({
        user_id: user.id,
        name: p.name,
        color: p.color,
        size: p.size,
        model: p.model,
        price: p.price,
        description: p.description,
        expiration_date: p.expiration_date ? new Date(p.expiration_date).toISOString() : null,
        image_url: p.image_url,
      }))
    );

    if (error) {
      console.error("Error inserting products:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      count: products.length,
      message: `${products.length} productos importados correctamente`,
    });
  } catch (err) {
    console.error("Error processing Excel:", err);
    return NextResponse.json({ error: "Error processing file" }, { status: 500 });
  }
}
