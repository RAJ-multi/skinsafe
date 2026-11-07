import { NextResponse } from "next/server";
import { ChemistryEngine } from "@/lib/chemistry/engine";

export async function GET() {
  try {
    const result = await ChemistryEngine.analyze("NC(=O)c1cccnc1");
    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json(
      {
        detail: {
          error_type: "ComputationalError",
          message: `Unexpected error analyzing Niacinamide: ${err?.message || String(err)}`,
        },
      },
      { status: 500 }
    );
  }
}
