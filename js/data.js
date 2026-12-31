/**
 * data.js
 * -----------------------------------------------------------------------
 * All first-aid content lives here as plain data, kept separate from the
 * app logic in app.js. This makes two things easy later:
 *   1. Adding a new emergency card = adding one object to CATEGORIES.
 *   2. Adding a new language = filling in another key next to `en`
 *      (see the LANG_NOTE at the bottom of this file — please read it
 *      before adding a language for real-world use).
 *
 * Content is a plain-language paraphrase of standard first-aid practice
 * (the same core steps taught by Red Cross / St John / NDMA-style basic
 * first aid manuals), written for quick scanning under stress rather
 * than as a medical text. It is NOT a substitute for certified first-aid
 * training or professional medical care.
 * -----------------------------------------------------------------------
 */

// India-wide single emergency number. Change/extend per-state if needed.
const EMERGENCY_NUMBER = '108';

/*
 * `critical: true` means one thing and only one thing: the first instruction
 * on this card is to call emergency services, before anything else. It drives
 * the red card border and the "Call first" badge on the home grid. Cards where
 * calling is conditional on what you actually see (a large burn, a suspected
 * neck injury, trouble breathing after a sting) stay `false` — the step itself
 * carries the condition. If a flag ever stops matching that rule, the badge
 * stops meaning anything, so the definition lives next to the data.
 */
const CATEGORIES = [
  {
    id: 'unresponsive',
    critical: true,
    icon: 'heartPulse',
    sources: ['IFRC 2025, p152–153, p158–162, p196–198'],
    label: {
      en: 'Not breathing / unresponsive'
    },
    subtitle: {
      en: "Won't wake up, chest not moving"
    },
    signs: {
      en: [
        'Does not respond to your voice, a shoulder tap, or a shake',
        'Not breathing, or only making occasional gasps',
        'No normal movement'
      ]
    },
    steps: {
      en: [
        'Make sure the area is safe, then tap their shoulders firmly and shout — check if they respond.',
        `Call ${EMERGENCY_NUMBER} now, or point at one specific bystander and tell them to call while you continue.`,
        'Tilt their head back and lift the chin to open the airway, then look, listen and feel for breathing for up to 10 seconds.',
        'If they are breathing normally but do not wake up: roll them onto their side (recovery position), tilt the head back, and keep monitoring their breathing until help arrives.',
        'If they are not breathing normally, kneel beside their chest and start compressions: push hard and fast in the centre of the chest, about 5 cm deep, at roughly 100–120 pushes per minute.',
        'If you are trained and willing, give 2 rescue breaths after every 30 compressions. If not, keep doing compressions only, without stopping.',
        'Ask a bystander to bring a defibrillator (AED) as soon as possible — switch it on and follow its voice prompts as soon as it arrives.',
        'Keep going in cycles of 30 compressions to 2 breaths (or continuous compressions) until the person wakes up, help arrives and takes over, or you are physically unable to continue.',
        'If someone else can help, swap who does the compressions every two minutes — tired arms give weaker compressions.'
      ]
    },
    doNot: {
      en: [
        "Don't stop to repeatedly search for a pulse — focus on breathing and responsiveness instead",
        "Don't stop compressions because you're worried about hurting them — broken ribs heal, but the brain cannot go long without blood flow",
        "Don't lean on the chest between compressions — let it come back up fully each time",
        "Don't give up early — keep going until help arrives or they clearly recover"
      ]
    }
  },
  {
    id: 'choking',
    critical: true,
    icon: 'blocked',
    sources: ['IFRC 2025, p238–240'],
    label: { en: 'Choking' },
    subtitle: { en: "Can't breathe, speak, or cough" },
    signs: {
      en: [
        'Clutching the throat with one or both hands',
        'Cannot speak, cry, or cough properly',
        'Face turning red, then blue; panic in their eyes'
      ]
    },
    steps: {
      en: [
        'Ask them clearly: "Are you choking?" If they can cough hard or speak, encourage them to keep coughing — do not interfere yet.',
        `If they cannot breathe, speak, or cough at all, call ${EMERGENCY_NUMBER} or have someone else call immediately.`,
        'Stand slightly behind and to the side, support their chest with one hand, and give up to 5 firm, sharp blows between the shoulder blades with the heel of your other hand.',
        'If that has not cleared it, stand behind them, make a fist just above their belly button, grasp it with your other hand, and give up to 5 quick inward-and-upward thrusts (abdominal thrusts).',
        'Keep alternating 5 back blows and 5 abdominal thrusts until the object comes out, or the person stops responding.',
        'If they become unresponsive: lower them to the ground carefully and begin CPR — before rescue breaths, glance in the mouth and remove any object you can actually see.'
      ]
    },
    doNot: {
      en: [
        "Don't use abdominal thrusts on infants, or on visibly pregnant people — use chest thrusts instead (see Infant choking notes below)",
        "Don't sweep a finger blindly through the mouth if you can't actually see an object — you can push it deeper",
        "Don't slap the back of a choking infant the same way as an adult — support them face-down along your forearm instead"
      ]
    },
    extra: {
      en: {
        heading: 'For a choking infant (under 1 year)',
        text: 'Lay the infant face-down along your forearm, supporting the head, with the body angled downward. Give up to 5 firm back blows between the shoulder blades with the heel of your hand. If that doesn\'t work, turn the baby over and lay them on your knees, then use the two-thumbs encircling technique to give up to 5 chest thrusts on the breastbone. Alternate the two. If the infant stops responding, begin infant CPR.'
      }
    }
  },
  {
    id: 'bleeding',
    critical: true,
    icon: 'droplet',
    sources: ['IFRC 2025, p256–257'],
    label: { en: 'Severe bleeding' },
    subtitle: { en: 'Heavy or spurting blood loss' },
    signs: {
      en: [
        'Blood flowing steadily or spurting from a wound',
        'Clothing or dressings soaked through with blood',
        'Skin turning pale, cold or clammy; person feels faint or confused (signs of shock)'
      ]
    },
    steps: {
      en: [
        `Call ${EMERGENCY_NUMBER}, or have someone call, as soon as you can.`,
        'Ask the person to press firmly on the wound themselves if they can — it puts pressure on faster and keeps you safer.',
        'Help the person to lie down.',
        'If you have gloves, put them on. Expose the wound by moving or cutting clothing away.',
        'Press down firmly on the wound with a clean cloth, dressing, or even your bare hand if nothing else is available.',
        'If blood soaks through, add more layers on top — do not remove the first layer, as this restarts the bleeding.',
        'If direct pressure is not working and the wound is on an arm or leg, consider a tourniquet or haemostatic dressing if you have one — note the exact time it went on and tell emergency responders.',
        'Keep the person lying down, warm, and talking to you. Watch closely for signs of shock (pale, clammy, rapid weak pulse, confusion) until help arrives.'
      ]
    },
    doNot: {
      en: [
        "Don't remove any object that is embedded in the wound — pack dressings firmly around it instead and press either side of it",
        "Don't use a tourniquet unless direct pressure has failed on an arm or leg — if you do, note the exact time it went on and tell emergency responders",
        "Don't give the person anything to eat or drink"
      ]
    }
  },
  {
    id: 'burns',
    critical: false,
    icon: 'flame',
    sources: ['IFRC 2025, p288–290'],
    label: { en: 'Burns' },
    subtitle: { en: 'Heat, chemical, or scald injury' },
    signs: {
      en: [
        'Reddened skin (first degree)',
        'Blistering (second degree)',
        'White, leathery, or charred skin — sometimes with little pain because nerves are damaged (third degree, most serious)'
      ]
    },
    steps: {
      en: [
        'Stop the burning: move the person away from the heat source, or remove smouldering clothing. Do not pull off anything that is stuck to the skin.',
        'Cool the burn under cool (not ice-cold) running water for at least 10 minutes — 20 if you can.',
        'Gently remove rings, watches, or tight clothing near the burn before it starts to swell.',
        'Cover loosely with cling film, or a clean, non-fluffy cloth, laid over the burn rather than wrapped tightly.',
        `For large or deep burns, burns on the face, mouth, throat, hands or genitals, any burn on a child, or a burn from chemicals, electricity or flames: lay them down, keep them warm, and call ${EMERGENCY_NUMBER}.`
      ]
    },
    doNot: {
      en: [
        "Don't apply ice, butter, oil, toothpaste or any home remedy to a burn",
        "Don't burst any blisters that form",
        "Don't use fluffy cotton wool directly against a burn — fibres will stick to it"
      ]
    }
  },
  {
    id: 'fracture',
    critical: false,
    icon: 'bone',
    sources: ['IFRC 2025, p301–302'],
    label: { en: 'Broken bone' },
    subtitle: { en: 'Suspected fracture or dislocation' },
    signs: {
      en: [
        'Pain, swelling, or an odd shape at the injury site',
        'Unable to move or put weight on the area',
        'The person heard or felt the bone break',
        'In an open fracture, bone may be visible through the skin'
      ]
    },
    steps: {
      en: [
        'Keep the person still and encourage them not to move the injured part.',
        'If there is bleeding, control it first with firm pressure around — not directly on — any visible bone.',
        'Support the limb gently in the position you found it. If help will be delayed, immobilise it with padded splints made from whatever is at hand (a rolled magazine, a board, thick cardboard) tied above and below the injury.',
        "Before and after splinting, check the fingers or toes beyond the injury for warmth, colour, and feeling — this tells you if a splint is too tight.",
        'A cold pack wrapped in cloth (never applied directly to skin) can ease pain and swelling for a closed fracture.',
        `Get the person to medical care. Call ${EMERGENCY_NUMBER} directly, without moving them, if you suspect an injury to the neck, back, hip, or thigh bone.`
      ]
    },
    doNot: {
      en: [
        "Don't try to push a bone back into place or straighten a badly deformed limb",
        "Don't let the person eat or drink, in case they need surgery",
        "Don't move someone with a suspected neck, back, or hip injury unless they are in immediate danger where they are"
      ]
    }
  },
  {
    id: 'snakebite',
    critical: true,
    icon: 'snake',
    sources: ['IFRC 2025, p340–342'],
    label: { en: 'Snake bite' },
    subtitle: { en: 'Bitten by a snake' },
    signs: {
      en: [
        'One or two puncture marks, local pain, swelling or bruising',
        'Possible nausea, vomiting, blurred vision, or difficulty breathing/swallowing if venom has spread',
        'Not all bites inject venom, but every snake bite needs medical assessment'
      ]
    },
    steps: {
      en: [
        'Keep the person as calm and still as possible — moving speeds up how fast venom spreads through the body.',
        'Help them lie down in a comfortable position and ask them to move as little as possible.',
        'Remove rings, watches, or tight clothing near the bite before swelling starts.',
        'Mark the bite site and note the time of the bite, so responders can track any changes.',
        `Get to a hospital immediately — call ${EMERGENCY_NUMBER}. If it is safe to do so from a distance, note the snake's colour and pattern to describe to responders, but never chase or handle it.`,
        'If you are far from help and the limb must be carried: immobilise it with a non-elastic bandage or a piece of clothing, but do not wrap it tightly.'
      ]
    },
    doNot: {
      en: [
        "Don't cut the wound or try to suck out the venom",
        "Don't apply ice, a cold compress, or a tight tourniquet",
        "Don't rub the bite or give the person food, alcohol, or caffeine"
      ]
    }
  },
  {
    id: 'sting',
    critical: false,
    icon: 'bug',
    sources: ['IFRC 2025, p326–328, p376–378'],
    label: { en: 'Insect bite or sting' },
    subtitle: { en: 'Bee, wasp, ant, tick, or similar' },
    signs: {
      en: [
        'A painful, red, swollen spot, sometimes with a visible stinger or tick',
        'Warning signs of a severe allergic reaction: swelling of the face, lips or tongue, difficulty breathing, widespread rash, dizziness or fainting'
      ]
    },
    steps: {
      en: [
        'If a stinger is visible, scrape it out sideways with a card or fingernail — do not squeeze it, which can push more venom in.',
        'For an attached tick, grip it close to the skin with fine tweezers and pull straight out slowly and steadily, then clean the area.',
        'Wash the area with soap and water, then apply a cold pack to reduce pain and swelling.',
        `Watch closely for the next hour for any sign of a severe allergic reaction. If the face, lips or tongue swell, or breathing becomes difficult: call ${EMERGENCY_NUMBER}, help them lie down (let them sit up if breathing is difficult), and use an epinephrine autoinjector in the outer thigh if they have one — this can become life-threatening within minutes.`
      ]
    },
    doNot: {
      en: [
        "Don't ignore trouble breathing, facial swelling, or dizziness after a sting — treat it as a medical emergency",
        "Don't scratch the area, as it increases the risk of infection"
      ]
    }
  },
  {
    id: 'poisoning',
    critical: true,
    icon: 'alertTriangle',
    sources: ['IFRC 2025, p346–348'],
    label: { en: 'Poisoning' },
    subtitle: { en: 'Swallowed, inhaled, or absorbed poison' },
    signs: {
      en: [
        'Nausea, vomiting, or abdominal pain',
        'Confusion, drowsiness, or difficulty breathing',
        'Burns or stains around the mouth, unusual breath odour',
        'An open container of medicine, chemical, or plant material nearby'
      ]
    },
    steps: {
      en: [
        "Check the area is safe before you approach — don't put yourself at risk from fumes or spilled chemicals.",
        'Try to work out what was taken, roughly how much, and when. Keep any container or packaging to show responders.',
        `Call ${EMERGENCY_NUMBER} or a poison helpline right away and describe what happened.`,
        'Help the person into a comfortable position on their left side if possible, and monitor their breathing and level of response.',
        'If they are unresponsive but breathing normally, place them on their side (recovery position) so they cannot choke if they vomit.',
        'If they are not breathing, start CPR.',
        'Gather any bottles, packages, or containers with labels to give to responders.'
      ]
    },
    doNot: {
      en: [
        "Don't make the person vomit — this can damage their throat and cause more harm",
        "Don't give anything by mouth to someone who is drowsy or unresponsive"
      ]
    }
  },
  {
    id: 'drowning',
    critical: true,
    icon: 'waves',
    sources: ['IFRC 2025, p215–216'],
    label: { en: 'Drowning' },
    subtitle: { en: 'Pulled from water, not breathing normally' },
    signs: {
      en: [
        'Found submerged or struggling in water',
        'Coughing, gasping, or not breathing after rescue',
        'May appear alert at first but deteriorate afterward'
      ]
    },
    steps: {
      en: [
        "Only go into the water yourself if it's safe — reach with a pole, throw a rope or something that floats, rather than swimming out, wherever possible.",
        'Once out of the water, check if they are responsive and breathing normally.',
        'If they are not breathing, start CPR immediately — this comes before trying to drain water from the lungs. If you are trained and willing, give 2 rescue breaths after every 30 compressions; rescue breaths are especially valuable in drowning.',
        'If they are breathing, place them on their side in the recovery position in case they vomit water.',
        'Remove wet clothing and cover them with something warm and dry to prevent hypothermia.',
        `Call ${EMERGENCY_NUMBER} and get medical care even if they seem to recover quickly — complications from drowning can appear hours later.`
      ]
    },
    doNot: {
      en: [
        "Don't become a second victim — most rescuer deaths happen trying to physically swim out to someone without training or a flotation aid",
        "Don't delay CPR to try to empty water from the lungs first"
      ]
    }
  },
  {
    id: 'heartattack',
    critical: true,
    icon: 'heart',
    sources: ['IFRC 2025, p358–360'],
    label: { en: 'Possible heart attack' },
    subtitle: { en: 'Chest pain, still conscious' },
    signs: {
      en: [
        'Pain, pressure, squeezing, or heaviness in the centre of the chest lasting more than a few minutes, or that goes away and comes back',
        'Pain spreading to the arm, jaw, back, neck, or stomach',
        'Shortness of breath, sweating, nausea, or light-headedness',
        'Note: signs can be subtler in women — unexplained fatigue, nausea, or shortness of breath without obvious chest pain'
      ]
    },
    steps: {
      en: [
        `Call ${EMERGENCY_NUMBER} immediately — do not wait to see if it passes.`,
        'Help them sit down in a comfortable position and take their medication if they have been prescribed it.',
        'If a heart attack is suspected, suggest they chew 150–500 mg of aspirin (acetylsalicylic acid) — unless they are allergic to it, have a bleeding disorder, or have already taken it.',
        'Ask a bystander to bring a defibrillator (AED) if one is available.',
        'Reassure them, keep them calm and still, and keep talking to them so you can notice any change.',
        'If they lose responsiveness and stop breathing normally, begin CPR right away.'
      ]
    },
    doNot: {
      en: [
        "Don't let them walk around, drive themselves, or wait it out at home",
        "Don't give aspirin if they are allergic to it, have a bleeding disorder, or have already taken it",
        "Don't leave them alone, even to look for medication — send someone else if possible"
      ]
    }
  },
  {
    id: 'stroke',
    critical: true,
    icon: 'brain',
    sources: ['IFRC 2025, p366–368'],
    label: { en: 'Stroke' },
    subtitle: { en: 'Face drooping, arm weakness, slurred speech' },
    signs: {
      en: [
        'Face drooping on one side, or a lopsided smile',
        'Sudden weakness or numbness in one arm or leg',
        'Slurred or confused speech, or trouble understanding',
        'Sudden severe headache, dizziness, loss of balance, or blurred vision'
      ]
    },
    steps: {
      en: [
        'Check for the signs: face drooping, arm weakness, speech difficulty. If any one is present, treat it as a stroke.',
        `Call ${EMERGENCY_NUMBER} immediately and note the time the symptoms started — this matters for treatment.`,
        'Help the person into the most comfortable position, and support them if they are at risk of falling.',
        'Monitor their breathing and keep talking to them to reassure them.',
        'If they become unresponsive, open the airway and check their breathing — see the "Not breathing / unresponsive" card.'
      ]
    },
    doNot: {
      en: [
        "Don't wait to see if the symptoms pass — call for help immediately",
        "Don't give them anything to eat or drink",
        "Don't let them drive themselves to hospital"
      ]
    }
  },
  {
    id: 'seizure',
    critical: false,
    icon: 'zap',
    sources: ['IFRC 2025, p396–397'],
    label: { en: 'Seizure' },
    subtitle: { en: 'Fit, shaking, or sudden collapse' },
    signs: {
      en: [
        'Sudden collapse with jerking or stiffening of the body',
        'Loss of consciousness, confusion, or staring blankly',
        'Drooling, noisy breathing, or loss of bladder control',
        'Sleepiness and confusion afterwards'
      ]
    },
    steps: {
      en: [
        'Move nearby objects that could hurt them, and keep other people back.',
        'Place something soft (a cushion or folded sweater) under their head, remove glasses, and loosen anything tight around the neck.',
        'Do not restrain them — let the seizure run its course.',
        'When the shaking stops, place them on their side in the recovery position and stay with them until they are fully awake.',
        `Call ${EMERGENCY_NUMBER} if: it is their first seizure, it lasts more than 5 minutes, they have another one, they are injured, they do not wake up, they are pregnant or diabetic, or it happens in water.`,
        'Note the time the seizure started and how long it lasted.'
      ]
    },
    doNot: {
      en: [
        "Don't put anything in their mouth — not a spoon, not your fingers",
        "Don't hold them down or try to stop the shaking",
        "Don't give them food or drink until they are fully awake"
      ]
    }
  },
  {
    id: 'anaphylaxis',
    critical: true,
    icon: 'lungs',
    sources: ['IFRC 2025, p376–378'],
    label: { en: 'Severe allergic reaction' },
    subtitle: { en: 'Swelling, trouble breathing, collapse' },
    signs: {
      en: [
        'Swelling of the face, lips, tongue, or throat',
        'Difficulty breathing, wheezing, or a hoarse voice',
        'Widespread rash or hives, flushing, or itching',
        'Dizziness, fainting, vomiting, or a feeling of doom'
      ]
    },
    steps: {
      en: [
        `Call ${EMERGENCY_NUMBER} immediately — this can become life-threatening within minutes.`,
        'Help them lie down. If breathing is difficult, let them sit up instead.',
        'If they have an epinephrine autoinjector, help them use it — the best place is the middle of the outer thigh. It can go through thin clothing.',
        'Note the time of the injection. If there is no improvement after 5 minutes, use a second autoinjector if one is available.',
        'Keep them still and monitor their breathing. If they become unresponsive and stop breathing normally, begin CPR.'
      ]
    },
    doNot: {
      en: [
        "Don't let them stand up or walk around — this can make it worse",
        "Don't give anything by mouth if they are having trouble breathing",
        "Don't wait to see if it gets better — use the autoinjector and call for help"
      ]
    }
  },
  {
    id: 'heatstroke',
    critical: true,
    icon: 'sun',
    sources: ['IFRC 2025, p446–448'],
    label: { en: 'Heat stroke' },
    subtitle: { en: 'Hot, confused, or collapsed after heat' },
    signs: {
      en: [
        'Hot skin, and a very high body temperature',
        'Confusion, aggression, drowsiness, or unusual behaviour',
        'Rapid pulse, headache, nausea, or vomiting',
        'Collapse or unresponsiveness'
      ]
    },
    steps: {
      en: [
        'Stop all activity and move them to a cool place.',
        'Remove excess clothing and start cooling immediately — immerse them in cold water if possible, or apply ice packs to the neck, groin, and armpits, and fan them.',
        `Call ${EMERGENCY_NUMBER} — heat stroke is life-threatening.`,
        'If they are conscious and not vomiting, give them water, a sports drink, or cold tea with sugar.',
        'Keep cooling until help arrives, and monitor their breathing and level of response.',
        'If they become unresponsive, check their breathing and be ready to start CPR.'
      ]
    },
    doNot: {
      en: [
        "Don't give fluids to someone who is drowsy or unconscious",
        "Don't leave them in the heat or in the sun",
        "Don't give them alcohol"
      ]
    }
  },
  {
    id: 'headinjury',
    critical: false,
    icon: 'head',
    sources: ['IFRC 2025, p312–314'],
    label: { en: 'Head injury' },
    subtitle: { en: 'Blow to the head, concussion' },
    signs: {
      en: [
        'Headache, dizziness, nausea, or repeated vomiting',
        'Confusion, memory loss, or a blank stare',
        'Drowsiness, unequal pupils, or a seizure',
        'Clear fluid or blood from the nose or ear'
      ]
    },
    steps: {
      en: [
        'Stop the activity and help them rest in a quiet place.',
        'Watch for signs of concussion and any change in their level of response or breathing.',
        `If the injury is severe — they are confused, drowsy, vomiting repeatedly, or have fluid from the nose or ear — call ${EMERGENCY_NUMBER} and keep their head and neck still.`,
        'Keep monitoring them until help arrives. Symptoms can appear hours or days later.'
      ]
    },
    doNot: {
      en: [
        "Don't let them return to sport or activity the same day",
        "Don't leave them alone for the first few hours",
        "Don't give them alcohol or anything that could mask the symptoms"
      ]
    }
  },
  {
    id: 'spinalinjury',
    critical: true,
    icon: 'spine',
    sources: ['IFRC 2025, p307–309'],
    label: { en: 'Spinal injury' },
    subtitle: { en: 'Suspected neck or back injury' },
    signs: {
      en: [
        'Pain in the neck or back after a fall or crash',
        'Tingling, numbness, or weakness in the arms or legs',
        'Loss of bladder or bowel control',
        'A head injury, or an injury that could have bent the neck or back'
      ]
    },
    steps: {
      en: [
        'If they are awake and alert, reassure them and ask them to stay as still as possible.',
        'If they are a child, confused, or not following instructions, gently support their head so the neck and spine do not move.',
        `Call ${EMERGENCY_NUMBER} and wait for trained help.`,
        'Keep handling to a minimum, and watch their breathing and level of response.',
        'Keep them warm — maintain a normal body temperature.',
        'If they must be moved (for example, there is immediate danger), it takes at least two people, with one keeping the head in line with the spine.'
      ]
    },
    doNot: {
      en: [
        "Don't move the person unless they are in immediate danger",
        "Don't twist or bend the neck or back",
        "Don't remove a helmet unless you have to, to open the airway"
      ]
    }
  }

];

// Shown in the About panel: what the content is based on and when it was last
// checked against it. Bump `version` whenever a card's wording changes, and
// `reviewed` when someone has checked it against the guideline again.
const CONTENT_META = {
  guideline: 'IFRC International First Aid, Resuscitation and Education Guidelines 2025',
  version: '1.1.0',
  reviewed: '2026-12-28'
};

// A short, always-relevant safety reminder shown in the app footer/about
// panel — paraphrased from universal-precautions guidance.
const SAFETY_NOTE = {
  en: 'Protect yourself first: use gloves if you have them, avoid direct contact with someone else\'s blood or body fluids where possible, and wash your hands as soon as you can afterward.'
};

const UI_STRINGS = {
  en: {
    appName: 'First Response',
    tagline: "Tap what you see. We'll walk you through it.",
    homeHeading: "What's happening?",
    callNow: `Call ${EMERGENCY_NUMBER} now`,
    readAloud: 'Read steps aloud',
    stopReading: 'Stop reading',
    back: 'Back',
    signsHeading: 'Signs to look for',
    stepsHeading: 'What to do',
    doNotHeading: 'Do not',
    criticalBadge: 'Call first',
    installPrompt: 'Add this app to your home screen so it works with no signal.',
    installAction: 'Add to home screen',
    installDismiss: 'Not now',
    offlineReady: 'Saved for offline use',
    offlineSaving: 'Saving for offline use…',
    textSize: 'Text size',
    footerAbout: 'About & safety note',
    aboutTitle: 'About & safety note',
    close: 'Close',
    inAnEmergency: 'In an emergency',
    stepSpoken: 'Step',
    emergencyRegion: 'Emergency contact',
    homeDisclaimer: 'Call 108 for an ambulance. This guide supports — it does not replace — calling emergency services and getting trained medical help.',
    offlineUnavailable: 'Offline mode unavailable in this browser',
    offlineNotSupported: 'Offline mode not supported in this browser',
    sourcesHeading: 'Where this comes from',
    reviewedOn: 'Reviewed',
    disclaimer: `This app supports — but does not replace — calling ${EMERGENCY_NUMBER} and getting professional medical care. It is not a substitute for certified first-aid training.`
  }
};

/*
 * LANG_NOTE — read before adding another language
 * -----------------------------------------------------------------------
 * The structure above (label / subtitle / signs / steps / doNot / extra,
 * plus UI_STRINGS) is already keyed by language code so a new language is
 * just a new key, e.g. `hi` for Hindi, next to `en` in every object.
 *
 * Intentionally not pre-filled here: getting emergency medical instructions
 * WRONG in translation is worse than not translating them at all (e.g. a
 * mistranslated dosage, direction, or "do not" could cause real harm).
 * Before turning on a second language, have the exact translated steps
 * reviewed by a bilingual medical professional or a certified first-aid
 * trainer — not just a fluent speaker — and test the speech-synthesis
 * voice for that language on real devices, since coverage varies a lot
 * by phone/OS (see the voice section in app.js and the README).
 */
