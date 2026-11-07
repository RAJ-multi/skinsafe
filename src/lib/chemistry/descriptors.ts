import { CalculatedProperties } from "./types";

const ATOMIC_SYMBOLS: Record<number, string> = {
  1: "H",
  2: "He",
  3: "Li",
  4: "Be",
  5: "B",
  6: "C",
  7: "N",
  8: "O",
  9: "F",
  10: "Ne",
  11: "Na",
  12: "Mg",
  13: "Al",
  14: "Si",
  15: "P",
  16: "S",
  17: "Cl",
  18: "Ar",
  19: "K",
  20: "Ca",
  35: "Br",
  53: "I",
};

let rdkitInstancePromise: Promise<any> | null = null;

export async function getRDKitInstance(): Promise<any> {
  if (!rdkitInstancePromise) {
    rdkitInstancePromise = (async () => {
      // Dynamic import/require to prevent bundling issues with Next.js webpack
      const initRDKit = require("@rdkit/rdkit");
      return await initRDKit();
    })();
  }
  return rdkitInstancePromise;
}

export function computeHillFormula(molJson: any): string {
  try {
    const counts: Record<string, number> = {};
    const molecules = molJson?.molecules || [];
    if (!molecules.length) return "Unknown";

    const atoms = molecules[0]?.atoms || [];
    for (const a of atoms) {
      const z = a.z !== undefined ? a.z : 6;
      const sym = ATOMIC_SYMBOLS[z] || "C";
      counts[sym] = (counts[sym] || 0) + 1;
      if (typeof a.impHs === "number" && a.impHs > 0) {
        counts["H"] = (counts["H"] || 0) + a.impHs;
      }
    }

    let formula = "";
    if (counts["C"]) {
      formula += "C" + (counts["C"] > 1 ? counts["C"].toString() : "");
    }
    if (counts["H"]) {
      formula += "H" + (counts["H"] > 1 ? counts["H"].toString() : "");
    }
    const otherKeys = Object.keys(counts)
      .filter((k) => k !== "C" && k !== "H")
      .sort();
    for (const k of otherKeys) {
      formula += k + (counts[k] > 1 ? counts[k].toString() : "");
    }
    return formula || "Unknown";
  } catch {
    return "Unknown";
  }
}

export class MolecularDescriptorsCalculator {
  static async calculateDescriptors(mol: any): Promise<CalculatedProperties> {
    const rawDesc = JSON.parse(mol.get_descriptors());
    const molJson = JSON.parse(mol.get_json());
    const formula = computeHillFormula(molJson);

    const mw = Math.round((Number(rawDesc.amw) || 0) * 10000) / 10000;
    const exactMass = Math.round((Number(rawDesc.exactmw) || 0) * 10000) / 10000;
    const crippenClogp = Math.round((Number(rawDesc.CrippenClogP) || 0) * 10000) / 10000;
    const tpsa = Math.round((Number(rawDesc.tpsa) || 0) * 10000) / 10000;
    const hbd = parseInt(rawDesc.NumHBD, 10) || 0;
    const hba = parseInt(rawDesc.NumHBA, 10) || 0;
    const rotatableBonds = parseInt(rawDesc.NumRotatableBonds, 10) || 0;
    const molarRefractivity = Math.round((Number(rawDesc.CrippenMR) || 0) * 10000) / 10000;
    const heavyAtomCount = parseInt(rawDesc.NumHeavyAtoms, 10) || 0;
    const totalAtomCount = parseInt(rawDesc.NumAtoms, 10) || 0;

    return {
      molecular_formula: formula,
      molecular_weight: mw,
      exact_mass: exactMass,
      rdkit_crippen_clogp: crippenClogp,
      tpsa,
      hbd,
      hba,
      rotatable_bonds: rotatableBonds,
      molar_refractivity: molarRefractivity,
      heavy_atom_count: heavyAtomCount,
      total_atom_count: totalAtomCount,
    };
  }

  static generateSvgDepiction(mol: any, width = 320, height = 240): string | null {
    try {
      if (typeof mol.get_svg === "function") {
        return mol.get_svg(width, height);
      }
      return null;
    } catch {
      return null;
    }
  }
}
