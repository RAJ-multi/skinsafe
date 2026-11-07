export interface CalculatedProperties {
  molecular_formula: string;
  molecular_weight: number;
  exact_mass: number;
  rdkit_crippen_clogp: number;
  tpsa: number;
  hbd: number;
  hba: number;
  rotatable_bonds: number;
  molar_refractivity: number;
  heavy_atom_count: number;
  total_atom_count: number;
}

export interface RuleDetail {
  property_name: string;
  value: number;
  criterion: string;
  passed: boolean;
  violation: string | null;
}

export interface RuleAssessment {
  name: string;
  passed: boolean;
  violations_count: number;
  max_violations_allowed: number;
  violations: string[];
  details: RuleDetail[];
}

export interface DrugLikenessAssessment {
  lipinski: RuleAssessment;
  ghose: RuleAssessment;
  scientific_disclaimer: string;
}

export interface SkinPermeabilityPrediction {
  model_name: string;
  equation: string;
  reference: string;
  log_kp: number;
  kp_cm_h: number;
  kp_cm_s: number;
  permeability_class: "High" | "Moderate" | "Low";
  permeability_description: string;
  in_applicability_domain: boolean;
  domain_warnings: string[];
  prediction_disclaimer: string;
}

export interface ChemistryAnalysisResult {
  input_smiles: string;
  canonical_smiles: string;
  calculated_properties: CalculatedProperties;
  druglikeness_assessment: DrugLikenessAssessment;
  skin_permeability_prediction: SkinPermeabilityPrediction;
  svg_depiction: string | null;
}
