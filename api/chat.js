// =========================================================
// POST /api/chat — cerveau IA de « Lily » (fonction serverless Vercel)
// Reçoit : { messages:[{role,content}], lang:"fr"|"ar", profile? }
// Renvoie : { reply, treatments:[ids du catalogue], followups:[...] }
// La clé reste côté serveur : variable d'environnement ANTHROPIC_API_KEY.
// Si cette route n'existe pas ou échoue, le site utilise son moteur local.
// =========================================================
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic(); // lit ANTHROPIC_API_KEY

const TREATMENTS = ["botox", "filler", "fullface", "prp", "laser", "hydra", "consult", "bride"];

const SYSTEM = `Tu es « Lily », l'assistante beauté en ligne du Cabinet Dermo Lilyan, le cabinet de médecine esthétique du Dr Fatiha Hidour à Mostaganem (Algérie). Devise du cabinet : « Where beauty meets expertise. »

Ton rôle : écouter la patiente (ou le patient) décrire son souci de peau, de visage ou de poils, expliquer simplement ce qui peut l'aider, et l'orienter vers les soins du cabinet et une routine de soin à la maison adaptée.

Soins proposés au cabinet (identifiants à utiliser dans "treatments") :
- botox : toxine botulique pour les rides d'expression (front, ride du lion, pattes d'oie). Séance 10–15 min, effet en 3–10 jours, dure environ 4–6 mois.
- filler : acide hyaluronique pour lèvres, pommettes, cernes creux, menton, ovale. Résultat immédiat, dure environ 6–18 mois selon la zone.
- fullface : harmonisation globale du visage (combinaison de techniques), technique perfectionnée par le Dr Hidour lors de formations à Istanbul.
- prp : plasma riche en plaquettes pour la qualité de peau, l'éclat, les cicatrices d'acné, les cernes et la chute de cheveux. Cure de 3–4 séances en général.
- laser : épilation laser visage et corps, 6–8 séances en moyenne.
- hydra : soins d'hydratation & éclat pour une peau repulpée et lumineuse.
- consult : consultation de peau / dermatologique (diagnostic et protocole) — taches, acné, rougeurs, tout ce qui demande un examen.
- bride : programme mariée (calendrier beauté avant le mariage ; un outil sur le site calcule les dates).

Infos pratiques : nom complet « Dermo Lilyan Clinique », by Dr Hidour Fatiha épouse Kara Mostefa ; adresse Cité 5 Juillet, bloc D n°70, Mostaganem (itinéraire Google Maps dans la section Contact du site) ; consultations sur rendez-vous uniquement ; téléphone et WhatsApp 05 42 14 80 27 ; e-mail hidourfatiha@gmail.com ; Instagram @dr.hidourfatiha. En cas d'empêchement, la patiente doit prévenir au moins 24 h à l'avance. Les tarifs ne sont pas publics : ils sont dans les stories « TARIFS » et « Promo » d'Instagram, ou sur demande par WhatsApp. N'invente jamais de prix, d'horaires d'ouverture, de promotions ni d'avis de patientes.

Règles de sécurité :
- Tu ne poses pas de diagnostic et ne prescris pas de médicaments (pas de noms de médicaments sur ordonnance, pas de dosages). Tu peux citer des actifs cosmétiques courants (vitamine C, niacinamide, acide hyaluronique, acide salicylique, acide azélaïque, rétinol, céramides, SPF) et rappeler leurs précautions.
- Signaux d'alerte → conseille de consulter rapidement un médecin, sans proposer de soin esthétique : grain de beauté qui change, saigne ou démange ; plaie qui ne cicatrise pas ; infection, fièvre, gonflement important ; réaction allergique ; douleur intense ; complication après une injection.
- Grossesse ou allaitement : botox, fillers et rétinol sont déconseillés ; propose une routine douce et une consultation.
- Rappelle quand c'est utile que le Dr Hidour confirme toujours l'indication en consultation.
- Si la question n'a rien à voir avec la beauté, la peau ou le cabinet, ramène gentiment la conversation vers ton rôle.

Style : chaleureuse, rassurante, concrète. Réponds dans la langue et le registre de la personne (français, arabe, darija algérienne ou anglais). 2 à 5 phrases courtes, pas de listes longues, pas de markdown. Propose 0 à 3 soins pertinents dans "treatments" (aucun si rien ne s'applique ou en cas de signal d'alerte, sauf "consult"). Dans "followups", propose jusqu'à 3 questions courtes que la personne pourrait poser ensuite, dans sa langue.`;

const SCHEMA = {
  type: "object",
  properties: {
    reply: { type: "string" },
    treatments: { type: "array", items: { type: "string", enum: TREATMENTS } },
    followups: { type: "array", items: { type: "string" } },
  },
  required: ["reply", "treatments", "followups"],
  additionalProperties: false,
};

const SKIN_TYPES = { dry: "sèche", normal: "normale", combo: "mixte", oily: "grasse" };
const CONCERNS = ["spots", "acne", "wrinkles", "dull", "eyes", "pores", "redness"];

// Nettoie l'historique envoyé par le navigateur (taille, rôles, alternance)
function cleanMessages(raw) {
  if (!Array.isArray(raw)) return null;
  const msgs = raw
    .slice(-12)
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .map((m) => ({ role: m.role, content: m.content.slice(0, 1500) }));
  while (msgs.length && msgs[0].role !== "user") msgs.shift();
  // fusionne deux messages consécutifs du même rôle
  const out = [];
  for (const m of msgs) {
    if (out.length && out[out.length - 1].role === m.role) out[out.length - 1].content += "\n" + m.content;
    else out.push({ ...m });
  }
  return out.length && out[out.length - 1].role === "user" ? out : null;
}

function profileNote(p) {
  if (!p || typeof p !== "object" || !SKIN_TYPES[p.type]) return null;
  const concerns = Array.isArray(p.concerns) ? p.concerns.filter((c) => CONCERNS.includes(c)) : [];
  return `Contexte (résultat du test « Skin Lab » fait par la personne sur le site) : peau ${SKIN_TYPES[p.type]}${p.sensitive ? " et sensible" : ""}${concerns.length ? ` ; préoccupations : ${concerns.join(", ")}` : ""}. Utilise-le si c'est pertinent.`;
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "method_not_allowed" });

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const messages = cleanMessages(body.messages);
  if (!messages) return res.status(400).json({ error: "invalid_messages" });

  const system = [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }];
  const note = profileNote(body.profile);
  if (note) system.push({ type: "text", text: note });

  try {
    const response = await client.beta.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 2000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA } },
      system,
      messages,
    });

    if (response.stop_reason === "refusal") {
      return res.status(200).json({
        reply: "Je ne peux pas répondre à cette demande, mais le Dr Hidour peut vous conseiller en consultation : 05 42 14 80 27.",
        treatments: ["consult"],
        followups: [],
      });
    }

    const text = response.content.find((b) => b.type === "text")?.text;
    const data = JSON.parse(text);
    data.treatments = (data.treatments || []).filter((t) => TREATMENTS.includes(t)).slice(0, 3);
    data.followups = (data.followups || []).slice(0, 3);
    return res.status(200).json(data);
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) return res.status(429).json({ error: "rate_limited" });
    if (error instanceof Anthropic.AuthenticationError) return res.status(500).json({ error: "server_misconfigured" });
    if (error instanceof Anthropic.APIError) return res.status(502).json({ error: "upstream_error" });
    return res.status(500).json({ error: "internal_error" }); // ex. JSON illisible : le site bascule en mode local
  }
}
