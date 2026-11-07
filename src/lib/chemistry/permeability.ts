import { SkinPermeabilityPrediction } from "./types";

export class PottsGuyPermeabilityModel {
  static readonly MODEL_NAME = "Potts–Guy Empirical Equation (1992)";
  static readonly EQUATION = "log Kp (cm/h) = -2.72 + 0.71(cLogP) - 0.0061(MW)";
  static readonly REFERENCE =
    "Potts, R. O., & Guy, R. H. (1992). Predicting skin permeability via a simple equation. " +
    "Pharmaceutical Research, 9(5), 663-669.";
  static readonly PREDICTION_DISCLAIMER =
    "This value is a statistical model prediction of passive diffusion across in vitro human " +
    "stratum corneum from an aqueous vehicle based on the Potts-Guy (1992) equation (derived from " +
    "the Flynn 1990 dataset in cm/h). It is NOT an experimentally measured value. " +
    "The model does NOT account for vehicle composition, skin binding, follicular pathways, " +
    "physiological pH ionization changes, epidermal metabolic clearance, or formulation enhancers.";

  static predict(clogp: number, mw: number): SkinPermeabilityPrediction {
    const logKp = -2.72 + 0.71 * clogp - 0.0061 * mw;
    const kpCmH = Math.pow(10, logKp);
    const kpCmS = kpCmH / 3600.0;

    let classification: "High" | "Moderate" | "Low";
    let classificationDescription: string;

    if (logKp >= -2.0) {
      classification = "High";
      classificationDescription =
        "Compound possesses physicochemical traits favoring rapid passive stratum corneum diffusion " +
        "(typically low MW and moderate-to-high lipophilicity).";
    } else if (logKp >= -4.0) {
      classification = "Moderate";
      classificationDescription =
        "Compound exhibits intermediate transdermal permeation kinetics under passive aqueous conditions.";
    } else {
      classification = "Low";
      classificationDescription =
        "Compound exhibits low passive stratum corneum permeation, typical of high-MW or strongly hydrophilic solutes.";
    }

    const domainWarnings: string[] = [];
    let inDomain = true;

    if (mw > 500.0) {
      inDomain = false;
      domainWarnings.push(
        `Molecular weight (${mw.toFixed(1)} Da) exceeds the typical 500 Da applicability threshold for the Potts-Guy model.`
      );
    }

    if (clogp < -1.0 || clogp > 4.5) {
      inDomain = false;
      domainWarnings.push(
        `Crippen cLogP (${clogp.toFixed(2)}) lies outside the optimal empirical calibration domain (-1.0 to 4.5).`
      );
    }

    return {
      model_name: this.MODEL_NAME,
      equation: this.EQUATION,
      reference: this.REFERENCE,
      log_kp: Math.round(logKp * 1000) / 1000,
      kp_cm_h: parseFloat(kpCmH.toExponential(3)),
      kp_cm_s: parseFloat(kpCmS.toExponential(3)),
      permeability_class: classification,
      permeability_description: classificationDescription,
      in_applicability_domain: inDomain,
      domain_warnings: domainWarnings,
      prediction_disclaimer: this.PREDICTION_DISCLAIMER,
    };
  }
}
