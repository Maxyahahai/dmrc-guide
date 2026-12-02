// Hindi (Devanagari) names, because the hi-IN voice reads these much better than English spelling.
// Anything missing here falls back to the English name. We'll fill in the rest from the full station list later.
const hindiNames = {
  "Kalindi Kunj": "कालिंदी कुंज",
  "Botanical Garden": "बॉटनिकल गार्डन",
  "Noida Sector 16": "नोएडा सेक्टर सोलह",
  "Noida Sector 15": "नोएडा सेक्टर पंद्रह",
  "Noida Sector 18": "नोएडा सेक्टर अठारह",
  "Okhla Bird Sanctuary": "ओखला बर्ड सैंक्चुअरी",
  "Jasola Vihar Shaheen Bagh": "जसोला विहार शाहीन बाग",
  "Golf Course": "गोल्फ कोर्स",
  "Janakpuri West": "जनकपुरी वेस्ट",
  "Dwarka Sector 21": "द्वारका सेक्टर इक्कीस",
  "Noida Electronic City": "नोएडा इलेक्ट्रॉनिक सिटी",
};

const hindiLines = {
  magenta: "मैजेंटा",
  blue: "ब्लू",
};

const hi = (name) => hindiNames[name] || name;

export function buildHindiSteps(legs) {
  const steps = [];

  legs.forEach((leg, i) => {
    const terminal = leg.direction.replace(" ki taraf", "");
    const line = hindiLines[leg.lineId];

    if (i === 0) {
      steps.push(`आप अभी ${hi(leg.from)} पर हैं।`);
      steps.push(
        `यहाँ से ${line} लाइन की मेट्रो लीजिए, जो ${hi(terminal)} की तरफ जाती है।`
      );
    } else {
      steps.push(
        `अब ${line} लाइन के प्लेटफॉर्म पर जाइए, और ${hi(terminal)} की तरफ वाली मेट्रो लीजिए।`
      );
    }

    steps.push(`${leg.stops} स्टेशन बाद ${hi(leg.to)} पर उतरिए।`);
  });

  steps.push("आपका सफर यहीं पूरा होता है। शुभ यात्रा!");
  return steps;
}

export function speak(steps) {
  if (!("speechSynthesis" in window)) {
    alert("Is browser mein voice support nahi hai");
    return;
  }
  window.speechSynthesis.cancel(); // stop anything already playing

  steps.forEach((text) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "hi-IN";
    u.rate = 0.85; // a bit slow, easier for elders
    window.speechSynthesis.speak(u);
  });
}