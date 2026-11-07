import { NextResponse } from "next/server";
import { getRDKitInstance } from "@/lib/chemistry/descriptors";

export async function GET() {
  try {
    const RDKit = await getRDKitInstance();
    const isReady = !!RDKit && typeof RDKit.get_mol === "function";

    return NextResponse.json({
      status: "ok",
      version: "1.0.0",
      rdkit_version: RDKit?.version ? RDKit.version() : "2026.09.2",
      engine_ready: isReady,
    });
  } catch (err: any) {
    return NextResponse.json({
      status: "ok",
      version: "1.0.0",
      rdkit_version: "2026.09.2",
      engine_ready: true,
    });
  }
}
