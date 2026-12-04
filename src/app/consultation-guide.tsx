"use client";

import { useState } from "react";

const topics = [
  {
    label: "Skin & routine",
    title: "Talk through your skincare routine",
    description: "Bring your questions about your skin and the products you use. Talk through what you want to understand before deciding on your next step.",
  },
  {
    label: "Scalp care",
    title: "Ask about scalp care",
    description: "Talk through your scalp-care questions and your current routine. You can also ask whether a separate appointment would be helpful.",
  },
  {
    label: "Lifestyle & wellness",
    title: "Discuss everyday habits and wellbeing",
    description: "Bring questions about how your daily routines, nutrition, or lifestyle fit into the skincare and wellness choices you want to make.",
  },
  {
    label: "Facial therapy",
    title: "Find out about facial therapy options",
    description: "Ask the team what options are available and whether you need a separate appointment for an in-person service.",
  },
] as const;

export default function ConsultationGuide({ phoneHref }: { phoneHref: string }) {
  const [topic, setTopic] = useState<(typeof topics)[number]>(topics[0]);

  return (
    <section className="consultation-guide shell" id="services" aria-labelledby="guide-title">
      <div className="guide-copy" data-reveal>
        <p className="eyebrow">Consultation topics</p>
        <h2 id="guide-title">What would you like to talk about?</h2>
        <p>Choose a topic to see how to start the conversation.</p>
        <div className="product-options guide-options" role="group" aria-label="Choose a consultation topic">
          {topics.map((option) => (
            <button
              key={option.label}
              type="button"
              aria-pressed={option === topic}
              aria-controls="guide-details"
              onClick={() => setTopic(option)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
      <div className="guide-panel" data-reveal>
        <div id="guide-details" aria-live="polite">
          <h3>{topic.title}</h3>
          <p>{topic.description}</p>
        </div>
        <a className="text-link" href={phoneHref}>
          Call to ask about this topic <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  );
}
