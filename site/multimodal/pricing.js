// Fictional Llamalytics data. The captured messenger supplies the surrounding UI.
const free = {
  name: "Free",
  description: "Try one dashboard with your team.",
  price: "$0",
  terms: "Free forever · Up to 3 people",
  action: "Start for free",
};
const pro = {
  name: "Pro",
  description: "Share unlimited dashboards and schedule weekly reports.",
  price: "$6",
  regular: "$12",
  offer: "50% off for 3 months",
  terms: "USD per person, per month. Then $12 monthly.",
  action: "Get started with Pro",
};
const business = {
  name: "Business+",
  description: "Manage multiple teams with advanced permissions and single sign-on.",
  price: "$24",
  terms: "USD per person, per month. Billed annually.",
  action: "Get started with Business+",
};
const enterprise = {
  name: "Enterprise+",
  description: "Add custom data retention, dedicated support and onboarding.",
  price: "Custom pricing",
  terms: "Based on team size and support needs.",
  action: "Contact sales",
};

const examples = {
  offer: { reply: "Pro is half price for your first three months.", plans: [pro] },
  compare: { reply: "Here’s how our four plans compare.", plans: [free, pro, business, enterprise] },
  sales: { reply: "For a company-wide rollout, we can tailor a quote to your team.", plans: [enterprise] },
  fallback: { reply: "For current rates and offers, check our pricing page.", plans: [] },
};

// Build markup only from the fixed examples, never from query string text.
export function pricingReply(example) {
  const { reply, plans } = Object.hasOwn(examples, example) ? examples[example] : examples.offer;
  const cards = plans.map((plan) => `
    <article class="plan" aria-label="${plan.name}">
      <div class="plan-heading">
        <h3>${plan.name}</h3>
        ${plan.offer ? `<span class="plan-badge">${plan.offer}</span>` : ""}
      </div>
      <p>${plan.description}</p>
      <div class="plan-price">
        ${plan.regular ? `<del aria-label="Regular price ${plan.regular}">${plan.regular}</del>` : ""}
        <strong>${plan.price}</strong>
      </div>
      <p class="plan-terms">${plan.terms}</p>
      <button type="button" data-preview="${plan.name} ${plan === enterprise ? "sales inquiry" : "signup"}">${plan.action}</button>
    </article>`);
  return `
    <p>${reply}</p>
    ${cards.length ? cards.join("") : '<button class="pricing-link" type="button" data-preview="Pricing page">View pricing</button>'}
    <p role="status"></p>`;
}

export function showPricing(root, example) {
  const timeline = root.querySelector('[data-component-name="Timeline.MessagesContainer"]');
  const styles = document.createElement("link");
  styles.rel = "stylesheet";
  styles.href = "pricing.css";
  root.append(styles);

  // Reuse the captured agent's speaker label and message styling, without its greeting.
  const answer = timeline.querySelector('[data-is-own="false"]').cloneNode(false);
  answer.classList.add("pricing-reply");
  answer.innerHTML = pricingReply(example);
  timeline.append(answer);

  const status = answer.querySelector('[role="status"]');
  for (const button of answer.querySelectorAll("[data-preview]")) {
    button.addEventListener("click", () => {
      button.after(status);
      status.textContent = `${button.dataset.preview} preview only. Nothing was submitted.`;
      status.scrollIntoView({ block: "nearest" });
    });
  }
  // Keep the reply visible in the library's short thumbnail.
  if (window.innerHeight <= 480) {
    styles.addEventListener("load", () => { timeline.scrollTop = answer.offsetTop; });
  }
}
