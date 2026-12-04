/**
 * LAYER 3: UI COMPONENTS (JudgeCard)
 * ----------------------------------
 * Displays the Judge's final recommendation, score bars, and reasoning.
 */
export default function JudgeCard({ judge }) {
  const s1Score = Number(judge?.solution_1_score ?? 0);
  const s2Score = Number(judge?.solution_2_score ?? 0);
  const isTie = s1Score === s2Score;

  const recommendationText = isTie
    ? `Tie (${s1Score}/10 each)`
    : s1Score > s2Score
    ? "Recommended: Solution 1 (Mistral)"
    : "Recommended: Solution 2 (Cohere)";

  return (
    <div className="judge-card">
      <div className="judge-accent-bar" />

      <div className="judge-inner">
        <div className="judge-header">
          <span className="judge-title">Judge Evaluation</span>
          <span className="judge-verdict-pill">{recommendationText}</span>
        </div>

        <div className="judge-grid">
          <div className="judge-col">
            <div className="judge-score-row">
              <span className="judge-model-name">Solution 1 (Mistral)</span>
              <span className="judge-score-val s1">{s1Score} / 10</span>
            </div>
            <div className="score-track">
              <div
                className="score-fill s1"
                style={{ width: `${Math.min(100, Math.max(0, s1Score * 10))}%` }}
              />
            </div>
            <p className="judge-reasoning">{judge?.solution_1_reasoning}</p>
          </div>

          <div className="judge-col">
            <div className="judge-score-row">
              <span className="judge-model-name">Solution 2 (Cohere)</span>
              <span className="judge-score-val s2">{s2Score} / 10</span>
            </div>
            <div className="score-track">
              <div
                className="score-fill s2"
                style={{ width: `${Math.min(100, Math.max(0, s2Score * 10))}%` }}
              />
            </div>
            <p className="judge-reasoning">{judge?.solution_2_reasoning}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
