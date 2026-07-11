import {
  ArrowUpRight,
  Globe2,
  Network,
  PackageCheck,
  Power,
  TerminalSquare,
  Wifi,
  WandSparkles,
} from "lucide-react";

const icons = [
  Wifi,
  TerminalSquare,
  Power,
  PackageCheck,
  Network,
  Globe2,
];

export default function PromptTemplates({templates, onSelect}) {
  return (
    <section className="quick-start">
      <div className="quick-start__heading">
        <div>
          <span className="eyebrow">Start with a common issue</span>
          <h3>Quick support templates</h3>
        </div>

        <div className="quick-start__badge">
          <WandSparkles size={14} />
          One-click prompts
        </div>
      </div>

      <div className="quick-start__grid">
        {templates.map((template, index) => {
          const Icon = icons[index % icons.length];

          return (
            <button
              className="quick-start-card"
              type="button"
              key={template.title}
              onClick={() => onSelect(template.prompt)}
            >
              <span className="quick-start-card__icon">
                <Icon size={20} />
              </span>

              <span className="quick-start-card__content">
                <strong>{template.title}</strong>
                <small>{template.description || template.prompt}</small>
              </span>

              <ArrowUpRight
                className="quick-start-card__arrow"
                size={16}
              />
            </button>
          );
        })}
      </div>
    </section>
  );
}
