/* English for FICHES / BEFORE_AFTER / JOURNAL (same shape as .fr) */
(() => {
  const F = window.FICHES;
  const set = (id, en, care, alert) => {
    F[id].en = en;
    (care || []).forEach((c, i) => F[id].care[i].en = c);
    if (alert) F[id].alert.en = alert;
  };
  set("botox", { name:"Botox", tag:"Expression lines", what:"Botulinum toxin relaxes the muscles behind expression lines (forehead, frown lines, crow's feet) for a rested face, without freezing your expression.",
    facts:{ dur:"10–15 min", anesth:"None (very fine needle)", down:"None", onset:"3 to 10 days", last:"4 to 6 months", sessions:"1 + check-up at day 14" },
    ideal:["Forehead lines","Frown lines","Crow's feet","Wrinkle prevention"],
    before:["Avoid aspirin and anti-inflammatories 3 days before (unless medically advised)","Come without makeup"],
    contra:["Pregnancy and breastfeeding","Some neuromuscular diseases","Infection on the area"] },
    [["Stay upright for 4 h, don't lie down","Don't massage or touch the areas","No sport or tight cap today"],
     ["No hammam, sauna or very hot bath for 48 h","Makeup allowed"],
     ["The effect starts to show","Keep your usual routine + SPF"],
     ["Full result: check-up appointment if a touch-up is needed"]],
    "Drooping eyelid, difficulty swallowing or breathing: contact the clinic or emergency services immediately.");
  set("filler", { name:"Filler (hyaluronic acid)", tag:"Volume & contours", what:"A hyaluronic acid gel — a molecule naturally present in the skin — injected to restore volume, hydration and definition.",
    facts:{ dur:"20–45 min", anesth:"Numbing cream + lidocaine in the product", down:"Possible swelling 24–72 h", onset:"Immediate", last:"6 to 18 months", sessions:"1 + check-up at day 14" },
    ideal:["Lips","Cheekbones","Hollow under-eyes","Chin","Jawline"],
    before:["Avoid aspirin and alcohol 48 h before","No dental work 2 weeks before/after","Plan at least 2 weeks before an event"],
    contra:["Pregnancy and breastfeeding","Active cold sore","Unstabilised autoimmune disease"] },
    [["Cold (ice in a cloth) for 10 min if swollen","No makeup for 12 h","No sport today"],
     ["Swelling or a small bruise: that's normal","Avoid hammam, sauna and strong sun for 48 h","Sleep on your back, head raised"],
     ["Swelling goes down, the result takes shape","No facial massage for 1 week"],
     ["Final result: check-up with Dr Hidour"]],
    "Severe pain, skin turning white or purple, vision problems: call the clinic IMMEDIATELY.");
  set("fullface", { name:"Full face 🇹🇷", tag:"Global harmonisation", what:"A global approach combining several techniques (fillers, Botox…) into one plan to balance the whole face, inspired by protocols learned in Istanbul.",
    facts:{ dur:"45–90 min", anesth:"Numbing cream", down:"Possible swelling 24–72 h", onset:"Immediate, final at day 14", last:"12 to 18 months", sessions:"1 to 2 + check-up" },
    ideal:["Tired-looking face","Loss of volume","Profile to harmonise","Sagging jawline"],
    before:["Prior consultation required","No aspirin 3 days before","Plan 2 weeks before an event"],
    contra:["Pregnancy and breastfeeding","Infection or active cold sore"] });
  set("prp", { name:"PRP", tag:"Regeneration", what:"We take a little of your blood, spin it to concentrate the platelets, then reinject this plasma rich in growth factors into the skin or scalp.",
    facts:{ dur:"30–45 min", anesth:"Numbing cream", down:"Redness for 24 h", onset:"2 to 4 weeks", last:"Maintenance 1–2 times/year", sessions:"Course of 3–4, 1 month apart" },
    ideal:["Complexion glow","Acne scars","Dark circles","Hair loss"],
    before:["Drink plenty of water the day before","Eat normally on the day","Avoid anti-inflammatories 1 week before"],
    contra:["Blood clotting disorders","Significant anaemia","Ongoing infection or cancer"] },
    [["Don't wash the area for 6 h","No makeup for 12 h","Slight redness: normal"],
     ["Gentle cleanser and moisturiser only","No hammam or intense sport for 48 h","SPF 50 is a must"],
     ["Back to your routine (no acids or retinol for 1 week)"],
     ["Time for your next session"]],
    "Spreading redness, heat, fever: contact the clinic.");
  set("laser", { name:"Laser hair removal", tag:"Face & body", what:"The laser targets the hair pigment and gradually destroys the follicle. A lasting result after several sessions.",
    facts:{ dur:"5–45 min depending on the area", anesth:"Not needed (rubber-band feeling)", down:"Redness for a few hours", onset:"Hairs fall out in 10–14 days", last:"Long-lasting", sessions:"6 to 8, every 4–8 weeks" },
    ideal:["Upper lip & chin","Underarms","Bikini line","Legs & arms"],
    before:["Shave the area the day before (no wax or threading 4 weeks before)","No tanning or self-tanner 2 weeks before","No cream on the day"],
    contra:["Pregnancy","Tanned skin","Some photosensitising medications","Lesion or infection on the area"] },
    [["Apply a soothing gel (aloe vera)","No sun, no scented deodorant on the underarms today"],
     ["SPF 50 on exposed areas for 2 weeks","No hammam or scrub for 48 h"],
     ["Hairs are falling out: that's normal, exfoliate gently","Between sessions: razor only, never wax or tweezers"],
     ["Time for your next session"]],
    "Blisters, burns or scabs: contact the clinic.");
  set("hydra", { name:"Hydration & glow", tag:"Glow boost", what:"Treatments that cleanse, deeply hydrate and wake up the complexion, for plumped, luminous skin — even without makeup.",
    facts:{ dur:"30–60 min", anesth:"None", down:"None", onset:"Immediate", last:"1 to 2 weeks, cumulative", sessions:"1 a month for maintenance" },
    ideal:["Dull complexion","Dehydrated skin","Before an event","All skin types"],
    before:["No retinol or scrub 48 h before"],
    contra:["Active lesion or eczema flare on the face"] },
    [["No makeup for 6 h","Enjoy the glow ✨"],
     ["SPF 50 and moisturiser morning and evening"],
     ["Maintenance session recommended"]],
    "Unusual reaction (strong redness, itching): contact the clinic.");

  ["Botox · forehead lines", "Filler · lips", "Laser · underarms"].forEach((t, i) => { if (window.BEFORE_AFTER[i]) window.BEFORE_AFTER[i].en = t; });

  const J = window.JOURNAL;
  const art = [
    { cat:"Botox", t:"Botox: 5 myths to forget", p:[
      "“Botox freezes the face.” False: well dosed, it only relaxes the targeted muscles. You keep your expressions, just more rested.",
      "“It's dangerous.” Botulinum toxin has been used in medicine for decades. The real safety factor: a trained doctor and a genuine product.",
      "“Once you start, you can't stop.” If you stop, the muscles simply return to their normal activity, with no rebound effect.",
      "“It's only for women over 40.” As soon as expression lines settle in, a small dose can prevent them.",
      "“It really hurts.” The needle is very fine and the session lasts about ten minutes."]},
    { cat:"Laser", t:"Laser and the Algerian sun: the right calendar", p:[
      "Laser targets pigment: tanned skin raises the risk of burns. The ideal is to start in autumn or winter.",
      "Between sessions, protect treated areas with SPF 50 and avoid the beach for two weeks after a session.",
      "Want to be ready for summer? Start in October or November: with a session every 4 to 8 weeks, you'll have done most of it before June."]},
    { cat:"PRP", t:"PRP: how your own blood regenerates your skin", p:[
      "PRP (platelet-rich plasma) uses a small sample of your blood, spun to concentrate the platelets and their growth factors.",
      "Reinjected into the skin, it boosts collagen production: a brighter complexion, refined texture, softened scars. On the scalp, it helps thicken hair.",
      "Since it comes from you, the risk of allergy is minimal. Plan a course of 3 to 4 sessions one month apart."]},
    { cat:"Routine", t:"Skin and the Mediterranean climate: the anti-heat routine", p:[
      "Sun, sea humidity and heat: skin produces more sebum but still gets dehydrated.",
      "Morning: gentle gel cleanser, vitamin C serum, light moisturising fluid and SPF 50, reapplied every 2 hours at the beach.",
      "Evening: careful makeup removal (SPF + sweat + salt), then a soothing moisturiser. Once a week, a hydrating mask."]},
    { cat:"Bridal", t:"Brides: the 6-month rule", p:[
      "The secret to perfect skin on the day is planning ahead. Treatments need time to give their full result.",
      "Laser: 6 months before. PRP and hydration: 2 to 3 months before. Filler: 4 weeks before. Botox: 3 weeks before. Final glow treatment: 1 week before.",
      "And above all, don't try anything new in the last week! Use our Bridal Programme to get your calendar."]}
  ];
  art.forEach((a, i) => { if (!J[i]) return; J[i].cat.en = a.cat; J[i].en = { t:a.t, p:a.p }; });
})();
