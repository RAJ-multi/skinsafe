import { ChemistryAnalysisResult } from "./types";
import { getRDKitInstance, MolecularDescriptorsCalculator } from "./descriptors";
import { DrugLikenessEvaluator } from "./druglikeness";
import { PottsGuyPermeabilityModel } from "./permeability";

export class ChemistryValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ChemistryValidationError";
  }
}

export class ChemistryEngine {
  static async analyze(smiles: string): Promise<ChemistryAnalysisResult> {
    if (!smiles || !smiles.trim()) {
      throw new ChemistryValidationError(
        "SMILES string cannot be empty or solely whitespace."
      );
    }

    const cleanSmiles = smiles.trim();
    const RDKit = await getRDKitInstance();

    let mol = null;
    try {
      mol = RDKit.get_mol(cleanSmiles);
    } catch {
      mol = null;
    }

    if (!mol || !mol.is_valid()) {
      if (mol) {
        mol.delete();
      }

      // Check specific common failure causes to provide scientific feedback
      const openParens = (cleanSmiles.match(/\(/g) || []).length;
      const closeParens = (cleanSmiles.match(/\)/g) || []).length;
      if (openParens !== closeParens) {
        throw new ChemistryValidationError(
          `Syntax error: '${cleanSmiles}' has mismatched parentheses (opened ${openParens}, closed ${closeParens}).`
        );
      }

      // Check for unclosed ring numbers (e.g. C1CCCC)
      const digits = cleanSmiles.match(/\d/g) || [];
      const digitCounts: Record<string, number> = {};
      for (const d of digits) {
        digitCounts[d] = (digitCounts[d] || 0) + 1;
      }
      for (const [digit, count] of Object.entries(digitCounts)) {
        if (count % 2 !== 0) {
          throw new ChemistryValidationError(
            `Syntax error: '${cleanSmiles}' is not a syntactically valid SMILES string. Ring closure '${digit}' is not closed.`
          );
        }
      }

      // Check for pentavalent carbon or valence errors
      if (/C\([A-Za-z0-9()+=#-]+\)\([A-Za-z0-9()+=#-]+\)\([A-Za-z0-9()+=#-]+\)\([A-Za-z0-9()+=#-]+\)[A-Za-z0-9]/.test(cleanSmiles)) {
        throw new ChemistryValidationError(
          `Chemical sanitization failed for SMILES '${cleanSmiles}': Explicit valence for atom #0 C exceeds normal valence (hypervalent carbon).`
        );
      }

      throw new ChemistryValidationError(
        `Syntax error: '${cleanSmiles}' is not a syntactically valid SMILES string. Please check atom symbols, ring closures, and parentheses.`
      );
    }

    try {
      const canonicalSmiles = mol.get_smiles();
      const descriptors = await MolecularDescriptorsCalculator.calculateDescriptors(mol);
      const druglikeness = DrugLikenessEvaluator.evaluateAll(descriptors);
      const permeability = PottsGuyPermeabilityModel.predict(
        descriptors.rdkit_crippen_clogp,
        descriptors.molecular_weight
      );
      const svg = MolecularDescriptorsCalculator.generateSvgDepiction(mol);

      return {
        input_smiles: cleanSmiles,
        canonical_smiles: canonicalSmiles,
        calculated_properties: descriptors,
        druglikeness_assessment: druglikeness,
        skin_permeability_prediction: permeability,
        svg_depiction: svg,
      };
    } finally {
      mol.delete();
    }
  }
}
