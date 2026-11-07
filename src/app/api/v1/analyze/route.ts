import { NextRequest, NextResponse } from "next/server";
import { ChemistryEngine, ChemistryValidationError } from "@/lib/chemistry/engine";

export async function POST(req: NextRequest) {
  let smiles = "";
  try {
    const body = await req.json();
    smiles = typeof body?.smiles === "string" ? body.smiles : "";
  } catch {
    return NextResponse.json(
      {
        detail: {
          error_type: "ChemistryValidationError",
          message: "Invalid JSON request body. Expected object with 'smiles' property.",
          smiles: "",
        },
      },
      { status: 422 }
    );
  }

  try {
    const result = await ChemistryEngine.analyze(smiles);
    return NextResponse.json(result);
  } catch (err: any) {
    if (err instanceof ChemistryValidationError) {
      return NextResponse.json(
        {
          detail: {
            error_type: "ChemistryValidationError",
            message: err.message,
            smiles,
          },
        },
        { status: 422 }
      );
    }

    return NextResponse.json(
      {
        detail: {
          error_type: "ComputationalError",
          message: `An unexpected computational error occurred: ${err?.message || String(err)}`,
        },
      },
      { status: 500 }
    );
  }
}
