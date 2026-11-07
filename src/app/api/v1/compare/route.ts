import { NextRequest, NextResponse } from "next/server";
import { ChemistryEngine, ChemistryValidationError } from "@/lib/chemistry/engine";

export async function POST(req: NextRequest) {
  let compounds: Array<{ name?: string; smiles: string }> = [];

  try {
    const body = await req.json();
    compounds = Array.isArray(body?.compounds) ? body.compounds : [];
  } catch {
    return NextResponse.json(
      {
        detail: {
          error_type: "PayloadError",
          message: "Invalid JSON request body. Expected object with 'compounds' array.",
        },
      },
      { status: 422 }
    );
  }

  if (compounds.length < 2) {
    return NextResponse.json(
      {
        detail: {
          error_type: "PayloadError",
          message: "At least two compounds are required for comparison.",
        },
      },
      { status: 422 }
    );
  }

  const results = [];

  for (let idx = 0; idx < compounds.length; idx++) {
    const item = compounds[idx];
    const displayName = item?.name?.trim() ? item.name.trim() : `Compound ${idx + 1}`;
    const smiles = item?.smiles?.trim() || "";

    try {
      const calcResult = await ChemistryEngine.analyze(smiles);
      results.push({
        name: displayName,
        ...calcResult,
      });
    } catch (err: any) {
      if (err instanceof ChemistryValidationError) {
        return NextResponse.json(
          {
            detail: {
              error_type: "ChemistryValidationError",
              message: `Error analyzing compound '${displayName}' (index ${idx}): ${err.message}`,
              compound_name: displayName,
              compound_index: idx,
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
            message: `Unexpected error analyzing '${displayName}': ${err?.message || String(err)}`,
          },
        },
        { status: 500 }
      );
    }
  }

  return NextResponse.json({
    compounds: results,
    comparison_count: results.length,
  });
}
