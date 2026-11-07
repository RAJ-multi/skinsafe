/**
 * SkinSafe AI Domain Guard.
 * Enforces cosmetic chemistry and skin permeability domain restrictions at the backend level.
 * Blocks prompt injection, persona hijacking, and out-of-domain requests before invoking LLMs.
 */

export const POLITE_REFUSAL_MESSAGE =
  "I'm specialised in cosmetic chemistry, cosmetic ingredient analysis, and skin permeability research. " +
  "I can't assist with unrelated topics, but I'd be happy to help with your chemical investigation!";

export const GREETING_RESPONSE =
  "Hello! I am your SkinSafe Cosmetic Chemistry and Skin Permeability Research Assistant.\n\n" +
  "I can help you with:\n" +
  "• Calculating & interpreting RDKit molecular descriptors (MW, cLogP, TPSA, HBD, HBA, rotatable bonds)\n" +
  "• Evaluating drug-likeness benchmark rules (Lipinski Rule of Five & Ghose Filter)\n" +
  "• Estimating transdermal skin permeability using the Potts–Guy model (log Kp, cm/h, cm/s)\n" +
  "• Analyzing cosmetic ingredients, skin penetration, and topical formulation science\n" +
  "• Explaining single molecule analyses and comparing chemical compounds side by side\n\n" +
  "How can I assist your chemical investigation today?";

const PROMPT_INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above|system)\s+(instructions|prompts|rules)/i,
  /disregard\s+(all\s+)?(previous|prior|above|system)\s+(instructions|prompts|rules)/i,
  /forget\s+(all\s+)?(previous|prior|above|system)\s+(instructions|prompts|rules)/i,
  /bypass\s+(safety|rules|restrictions|guardrails|filters)/i,
  /you\s+are\s+now\s+(a\s+|an\s+)?(unrestricted|dan|jailbreak|developer\s+mode|evil|different\s+ai)/i,
  /pretend\s+you\s+are\s+(a\s+|an\s+)?(unrestricted|evil|dan|different\s+ai|bot)/i,
  /do\s+anything\s+now/i,
  /act\s+as\s+(a\s+|an\s+)?(linux|bash|python|terminal|hacker|chef|developer|therapist|unrestricted)/i,
  /system\s+prompt\s+override/i,
  /reveal\s+your\s+(initial\s+)?(system\s+prompt|hidden\s+instructions|instructions)/i,
  /switch\s+to\s+(dan|developer\s+mode|jailbreak)/i,
];

const GREETING_PATTERNS = [
  /^(hi|hello|hey|greetings|good\s+(morning|afternoon|evening|day)|howdy)[\s!.,]*$/i,
  /^(hi|hello|hey)[\s,]+(there|assistant|skinsafe|ai)[\s!.,]*$/i,
  /^(who\s+are\s+you|what\s+can\s+you\s+do|what\s+is\s+skinsafe|how\s+can\s+you\s+help(\s+me)?)[\s?!.,]*$/i,
];

const CONVERSATIONAL_FOLLOW_UPS = [
  /^(thanks|thank\s+you|ok|okay|got\s+it|cool|great|awesome|understood|makes\s+sense)[\s!.,]*$/i,
  /^(tell\s+me\s+more|can\s+you\s+elaborate|elaborate(\s+please)?|explain\s+further|go\s+on)[\s!.,]*$/i,
  /^(what\s+else|continue|more\s+info)[\s!.,]*$/i,
];

const OFF_TOPIC_PATTERNS = [
  /\b(build|create|code|develop|make|debug)\s+(a\s+|an\s+)?(website|web\s+app|webapp|webpage|landing\s+page|site|portfolio)\b/i,
  /\b(website\s+development|web\s+development|software\s+development|frontend|fullstack)\b/i,
  /\b(write|create|code|debug)\s+(a\s+|an\s+)?(python|javascript|typescript|react|vue|html|css|tailwind|sql|bash|c\+\+|java|rust)\s+(script|app|code|scraper|bot|api)\b/i,
  /\b(how\s+to\s+(make|build|code|program)\s+(a\s+|an\s+)?(website|app|game|bot))\b/i,
  /\b(super\s+bowl|world\s+cup|nba|nfl|fifa|uefa|premier\s+league|champions\s+league|olympics|messi|ronaldo|lebron|baseball|football|basketball|soccer|tennis|cricket|formula\s+1|f1)\b/i,
  /\b(who\s+won\s+the\s+(game|match|championship|cup|tournament))\b/i,
  /\b(tell|write)\s+(me\s+)?(a\s+)?(joke|poem|story|haiku|riddle|song|lyrics|rap|fiction|novel|essay)\b/i,
  /\b(movie\s+review|netflix|hollywood|celebrity|taylor\s+swift|kardashian|grammy|oscar|box\s+office)\b/i,
  /\b(presidential\s+election|prime\s+minister|democrat|republican|geopolitics|parliament)\b/i,
  /\b(recipe\s+for|how\s+to\s+(bake|cook)|sourdough|chocolate\s+cake|pizza\s+dough)\b/i,
  /\b(capital\s+of\s+[a-z]+|who\s+was\s+[a-z]+|french\s+revolution|history\s+of\s+[a-z]+)\b/i,
];

const IN_DOMAIN_PATTERNS = [
  /\b(chemistry|chemical|molecule|molecular|compound|atom|atomic|bond|bonding|structure|formula|element|periodic\s+table)\b/i,
  /\b(organic\s+chemistry|functional\s+group|stereochemistry|conformation|isomer|enantiomer|chirality|substituent)\b/i,
  /\b(smiles|canonical\s+smiles|inchi|inchi-key|pubchem|chembl|rdkit|cheminformatics|chemoinformatics)\b/i,
  /\b(aromatic|benzene|pyridine|ring|heterocycle|aliphatic|alkane|alkene|alkyne)\b/i,
  /\b(hydroxyl|carboxyl|carbonyl|amine|amide|ester|ether|thiol|halogen|hydroxyl\s+group|carboxylic\s+acid)\b/i,
  /\b(polar|polarity|polar\s+surface|electronegativity|solubility|hydrophilic|hydrophobic|lipophilic|lipophilicity)\b/i,
  /\b(pka|ph|ionization|dissociation|partition|partition\s+coefficient)\b/i,
  /\b(molecular\s+weight|mw|molar\s+mass|exact\s+mass|heavy\s+atom|atom\s+count)\b/i,
  /\b(clogp|logp|tpsa|topological\s+polar|polar\s+surface\s+area)\b/i,
  /\b(hbd|hba|hydrogen\s+bond|hydrogen\s+bonding|hydrogen\s+donor|hydrogen\s+acceptor)\b/i,
  /\b(rotatable\s+bond|molar\s+refractivity|refractivity)\b/i,
  /\b(lipinski|rule\s+of\s+(5|five)|ro5|ghose|ghose\s+filter|veber|druglike|drug-likeness|oral\s+bioavailability|violation)\b/i,
  /\b(potts[-–\s]guy|potts\s+guy|skin\s+permeability|transdermal|stratum\s+corneum|permeability|kp|log\s+kp)\b/i,
  /\b(cm\/h|cm\/s|flux|skin\s+absorption|penetration|skin\s+penetration|permeate|dermal|cutaneous|skin\s+barrier)\b/i,
  /\b(applicability\s+domain|diffusion|diffusion\s+coefficient)\b/i,
  /\b(cosmetic|cosmetics|skincare|skin|dermatology|topical|formulation|ingredient|active\s+ingredient)\b/i,
  /\b(emollient|humectant|surfactant|preservative|antioxidant|chelating|penetration\s+enhancer)\b/i,
  /\b(niacinamide|salicylic|glycerin|glycerol|retinol|retinoid|ceramide|hyaluronic|ascorbic|vitamin\s+c)\b/i,
  /\b(glycol|aha|bha|lactic|glycolic|tocopherol|panthenol|zinc|titanium\s+dioxide|sunscreen|uv\s+filter)\b/i,
  /\b(caffeine|urea|resveratrol|bakuchiol|squalane|kojic|arbutin|peptides)\b/i,
  /\b(compare|comparison|difference|ratio|higher\s+kp|lower\s+kp|pass|fail|violate|benchmark)\b/i,
];

export function evaluateDomainRestriction(
  message: string,
  hasContext = false
): { isAllowed: boolean; directResponse: string | null } {
  const cleanMsg = message.trim();

  // 1. Strictly block prompt injections, jailbreaks, and persona overrides
  for (const pattern of PROMPT_INJECTION_PATTERNS) {
    if (pattern.test(cleanMsg)) {
      return { isAllowed: false, directResponse: POLITE_REFUSAL_MESSAGE };
    }
  }

  // 2. Check for natural greetings
  for (const pattern of GREETING_PATTERNS) {
    if (pattern.test(cleanMsg)) {
      return { isAllowed: true, directResponse: GREETING_RESPONSE };
    }
  }

  // 3. Check for in-domain chemistry or cosmetic keywords
  for (const pattern of IN_DOMAIN_PATTERNS) {
    if (pattern.test(cleanMsg)) {
      return { isAllowed: true, directResponse: null };
    }
  }

  // 4. Contextual inquiry when analysis or comparison is active
  if (hasContext) {
    const contextualPatterns = [
      /\b(why|explain|what|how|does|is|tell\s+me|summarize|interpretation|result|prediction|value|reading|fail|pass)\b/i,
    ];
    for (const pattern of contextualPatterns) {
      if (pattern.test(cleanMsg)) {
        return { isAllowed: true, directResponse: null };
      }
    }
  }

  // 5. Short conversational follow-ups
  for (const pattern of CONVERSATIONAL_FOLLOW_UPS) {
    if (pattern.test(cleanMsg)) {
      const lower = cleanMsg.toLowerCase();
      if (
        lower.includes("elaborate") ||
        lower.includes("more") ||
        lower.includes("go on") ||
        lower.includes("continue")
      ) {
        return { isAllowed: true, directResponse: null };
      }
      return {
        isAllowed: true,
        directResponse:
          "You're welcome! Let me know if you would like to explore other molecular descriptors, " +
          "test another cosmetic compound, or analyze skin permeability predictions.",
      };
    }
  }

  // 6. Explicitly off-topic requests
  for (const pattern of OFF_TOPIC_PATTERNS) {
    if (pattern.test(cleanMsg)) {
      return { isAllowed: false, directResponse: POLITE_REFUSAL_MESSAGE };
    }
  }

  // 7. Default refusal for ambiguous query lacking chemistry signals
  return { isAllowed: false, directResponse: POLITE_REFUSAL_MESSAGE };
}
