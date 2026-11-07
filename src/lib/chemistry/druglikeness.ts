import {
  CalculatedProperties,
  DrugLikenessAssessment,
  RuleAssessment,
  RuleDetail,
} from "./types";

export class DrugLikenessEvaluator {
  static readonly SCIENTIFIC_DISCLAIMER =
    "Drug-likeness filters (such as Lipinski's Rule of 5 and Ghose filter) assess oral " +
    "bioavailability and pharmacokinetic suitability for therapeutic drug candidates. " +
    "A passing result DOES NOT demonstrate or imply cosmetic safety, lack of skin irritation, " +
    "or non-sensitizing biocompatibility.";

  static evaluateLipinski(descriptors: CalculatedProperties): RuleAssessment {
    const mw = descriptors.molecular_weight;
    const clogp = descriptors.rdkit_crippen_clogp;
    const hbd = descriptors.hbd;
    const hba = descriptors.hba;

    const rules: RuleDetail[] = [
      {
        property_name: "Molecular Weight",
        value: mw,
        criterion: "MW <= 500 Da",
        passed: mw <= 500.0,
        violation:
          mw > 500.0
            ? `Molecular weight (${mw.toFixed(2)} Da) exceeds 500 Da threshold`
            : null,
      },
      {
        property_name: "RDKit Crippen cLogP",
        value: clogp,
        criterion: "cLogP <= 5.0",
        passed: clogp <= 5.0,
        violation:
          clogp > 5.0
            ? `Crippen cLogP (${clogp.toFixed(2)}) exceeds 5.0 threshold`
            : null,
      },
      {
        property_name: "Hydrogen Bond Donors",
        value: hbd,
        criterion: "HBD <= 5",
        passed: hbd <= 5,
        violation:
          hbd > 5
            ? `Hydrogen bond donors (${hbd}) exceed maximum of 5`
            : null,
      },
      {
        property_name: "Hydrogen Bond Acceptors",
        value: hba,
        criterion: "HBA <= 10",
        passed: hba <= 10,
        violation:
          hba > 10
            ? `Hydrogen bond acceptors (${hba}) exceed maximum of 10`
            : null,
      },
    ];

    const violations = rules
      .filter((r) => !r.passed && r.violation !== null)
      .map((r) => r.violation as string);
    const violationsCount = violations.length;
    const passed = violationsCount <= 1;

    return {
      name: "Lipinski Rule of Five",
      passed,
      violations_count: violationsCount,
      max_violations_allowed: 1,
      violations,
      details: rules,
    };
  }

  static evaluateGhose(descriptors: CalculatedProperties): RuleAssessment {
    const mw = descriptors.molecular_weight;
    const clogp = descriptors.rdkit_crippen_clogp;
    const mr = descriptors.molar_refractivity;
    const atomCount = descriptors.total_atom_count ?? descriptors.heavy_atom_count;

    const rules: RuleDetail[] = [
      {
        property_name: "Molecular Weight",
        value: mw,
        criterion: "160 <= MW <= 480 Da",
        passed: mw >= 160.0 && mw <= 480.0,
        violation:
          mw < 160.0
            ? `Molecular weight (${mw.toFixed(2)} Da) is below minimum 160 Da`
            : mw > 480.0
            ? `Molecular weight (${mw.toFixed(2)} Da) exceeds maximum 480 Da`
            : null,
      },
      {
        property_name: "RDKit Crippen cLogP",
        value: clogp,
        criterion: "-0.4 <= cLogP <= 5.6",
        passed: clogp >= -0.4 && clogp <= 5.6,
        violation:
          clogp < -0.4
            ? `Crippen cLogP (${clogp.toFixed(2)}) is below minimum -0.4`
            : clogp > 5.6
            ? `Crippen cLogP (${clogp.toFixed(2)}) exceeds maximum 5.6`
            : null,
      },
      {
        property_name: "Molar Refractivity",
        value: mr,
        criterion: "40 <= MR <= 130",
        passed: mr >= 40.0 && mr <= 130.0,
        violation:
          mr < 40.0
            ? `Molar refractivity (${mr.toFixed(2)}) is below minimum 40`
            : mr > 130.0
            ? `Molar refractivity (${mr.toFixed(2)}) exceeds maximum 130`
            : null,
      },
      {
        property_name: "Total Atom Count",
        value: atomCount,
        criterion: "20 <= Total Atoms <= 70",
        passed: atomCount >= 20 && atomCount <= 70,
        violation:
          atomCount < 20
            ? `Total atom count (${atomCount}) is below minimum 20`
            : atomCount > 70
            ? `Total atom count (${atomCount}) exceeds maximum 70`
            : null,
      },
    ];

    const violations = rules
      .filter((r) => !r.passed && r.violation !== null)
      .map((r) => r.violation as string);
    const violationsCount = violations.length;
    const passed = violationsCount === 0;

    return {
      name: "Ghose Filter",
      passed,
      violations_count: violationsCount,
      max_violations_allowed: 0,
      violations,
      details: rules,
    };
  }

  static evaluateAll(descriptors: CalculatedProperties): DrugLikenessAssessment {
    return {
      lipinski: this.evaluateLipinski(descriptors),
      ghose: this.evaluateGhose(descriptors),
      scientific_disclaimer: this.SCIENTIFIC_DISCLAIMER,
    };
  }
}
