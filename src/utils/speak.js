import { hindiNames } from "../data/stations";

const hindiLines = {
  magenta: "मैजेंटा",
  blue: "ब्लू",
  "blue-branch": "ब्लू",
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
  window.speechSynthesis.cancel();

  steps.forEach((text) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "hi-IN";
    u.rate = 0.85;
    window.speechSynthesis.speak(u);
  });
}