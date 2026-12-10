export function WhatIsFlow() {
  return (
    <figure className="card-quiet mt-6 p-4 sm:p-6">
      <svg
        viewBox="0 0 720 270"
        role="img"
        aria-labelledby="wif-title wif-desc"
        className="h-auto w-full font-mono"
      >
        <title id="wif-title">How a request flows through Crowkis</title>
        <desc id="wif-desc">
          Your app asks Crowkis first. On a hit, Crowkis returns the stored answer and the model is
          not called. On a miss, your app asks the model as before, then stores the answer in
          Crowkis, which checks it before keeping it, so the next question with the same meaning is
          a hit.
        </desc>
        <defs>
          <marker id="wif-ink" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" className="fill-ink" />
          </marker>
          <marker id="wif-crow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" className="fill-crow" />
          </marker>
        </defs>

        <rect x="20" y="100" width="140" height="90" rx="10" className="fill-paper-card stroke-ink" strokeWidth="2" />
        <text x="90" y="140" textAnchor="middle" className="fill-ink font-display" fontSize="16" fontWeight="700">Your app</text>
        <text x="90" y="162" textAnchor="middle" className="fill-ink-soft" fontSize="11">asks a question</text>

        <rect x="300" y="85" width="160" height="120" rx="10" className="fill-paper-card stroke-crow" strokeWidth="3" />
        <text x="380" y="132" textAnchor="middle" className="fill-ink font-display" fontSize="18" fontWeight="700">Crowkis</text>
        <text x="380" y="154" textAnchor="middle" className="fill-ink-soft" fontSize="11">same meaning as an</text>
        <text x="380" y="169" textAnchor="middle" className="fill-ink-soft" fontSize="11">answer it stored?</text>

        <rect x="580" y="100" width="120" height="90" rx="10" className="fill-paper-card stroke-ink" strokeWidth="2" strokeDasharray="6 4" />
        <text x="640" y="140" textAnchor="middle" className="fill-ink font-display" fontSize="15" fontWeight="700">Your model</text>
        <text x="640" y="162" textAnchor="middle" className="fill-ink-soft" fontSize="11">any provider</text>

        <line x1="160" y1="125" x2="296" y2="125" className="stroke-ink" strokeWidth="2" markerEnd="url(#wif-ink)" />
        <text x="230" y="115" textAnchor="middle" className="fill-ink" fontSize="11">1. question</text>

        <line x1="300" y1="170" x2="164" y2="170" className="stroke-crow" strokeWidth="4" markerEnd="url(#wif-crow)" />
        <text x="230" y="192" textAnchor="middle" className="fill-crow" fontSize="11" fontWeight="700">hit: stored answer</text>
        <text x="230" y="207" textAnchor="middle" className="fill-crow" fontSize="11">model not called</text>

        <path d="M90 194 V250 H640 V194" fill="none" className="stroke-ink" strokeWidth="2" strokeDasharray="6 4" markerStart="url(#wif-ink)" markerEnd="url(#wif-ink)" />
        <text x="365" y="242" textAnchor="middle" className="fill-ink" fontSize="11">2. miss: your app asks the model, as before</text>

        <path d="M90 100 V40 H380 V81" fill="none" className="stroke-ink" strokeWidth="2" strokeDasharray="6 4" markerEnd="url(#wif-ink)" />
        <text x="235" y="32" textAnchor="middle" className="fill-ink" fontSize="11">3. your app stores the answer; Crowkis checks it first</text>
      </svg>
      <figcaption className="mt-3 text-sm text-ink-soft">
        <span className="font-semibold text-crow">Red</span> is a hit: the answer comes from Crowkis
        and nobody pays the model. Dashed is a miss: your app calls the model as it always did,
        then stores the answer so the next question with the same meaning is a hit.
      </figcaption>
    </figure>
  );
}
