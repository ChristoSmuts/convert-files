interface PanelHeaderProps {
  eyebrow: string;
  title: string;
  hint?: string;
}

export function PanelHeader({ eyebrow, title, hint }: PanelHeaderProps) {
  return (
    <header className="panel-header">
      <p className="panel-eyebrow">{eyebrow}</p>
      <h2 className="panel-title">{title}</h2>
      {hint ? <p className="panel-hint">{hint}</p> : null}
    </header>
  );
}
