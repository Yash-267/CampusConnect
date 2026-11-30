export function getSkillTheme(skill = "") {
  const s = String(skill).toLowerCase().trim();

  // Frontend / Web UI (Soft Sky Blue)
  if (/react|vue|angular|html|css|tailwind|next|svelte|frontend|javascript|js\b|typescript|ts\b|web/i.test(s)) {
    return {
      bg: "bg-sky-50/90 text-sky-800 border-sky-200/80 hover:bg-sky-100",
      dot: "bg-sky-400",
    };
  }

  // Backend / Database / Cloud / Systems (Soft Emerald Green)
  if (/node|express|mongo|sql|postgres|database|backend|python|django|fastapi|java\b|spring|docker|aws|cloud|api|c\+\+|c#|golang|rust|redis/i.test(s)) {
    return {
      bg: "bg-emerald-50/90 text-emerald-800 border-emerald-200/80 hover:bg-emerald-100",
      dot: "bg-emerald-400",
    };
  }

  // AI / ML / Data Science / Math (Soft Violet Purple)
  if (/ai|ml|machine learning|deep learning|nlp|vision|tensorflow|pytorch|data|pandas|numpy|algorithm|opencv|llm/i.test(s)) {
    return {
      bg: "bg-violet-50/90 text-violet-800 border-violet-200/80 hover:bg-violet-100",
      dot: "bg-violet-400",
    };
  }

  // Mobile App (Soft Warm Amber)
  if (/mobile|flutter|react native|kotlin|swift|android|ios/i.test(s)) {
    return {
      bg: "bg-amber-50/90 text-amber-800 border-amber-200/80 hover:bg-amber-100",
      dot: "bg-amber-400",
    };
  }

  // Design / UX / Creative (Soft Rose Pink)
  if (/figma|design|ui\/ux|wireframe|adobe|illustrator|canva|creative/i.test(s)) {
    return {
      bg: "bg-rose-50/90 text-rose-800 border-rose-200/80 hover:bg-rose-100",
      dot: "bg-rose-400",
    };
  }

  // Default / Other (Clean Slate)
  return {
    bg: "bg-slate-100/80 text-slate-700 border-slate-200/70 hover:bg-slate-200/70",
    dot: "bg-slate-400",
  };
}

export default function SkillBadges({
  skills = [],
  matchedSkills = [],
  className = "",
  size = "sm",
}) {
  if (!skills || !skills.length) {
    return <p className="text-xs text-slate-400 italic">No skills listed</p>;
  }

  const isSmall = size === "sm";

  return (
    <div className={`flex flex-wrap gap-1.5 ${className}`}>
      {skills.map((skill) => {
        const theme = getSkillTheme(skill);
        const isMatched = Array.isArray(matchedSkills) &&
          matchedSkills.some(
            (m) => String(m).toLowerCase() === String(skill).toLowerCase()
          );

        return (
          <span
            key={skill}
            className={`inline-flex items-center gap-1.5 rounded-lg border font-medium transition-all ${
              isSmall ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs"
            } ${theme.bg} ${
              isMatched
                ? "ring-1.5 ring-amber-400 shadow-2xs font-semibold"
                : ""
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${isMatched ? "bg-amber-500" : theme.dot}`} />
            {skill}
            {isMatched && (
              <span className="text-[10px] text-amber-600 font-bold" title="Matches your profile">
                ✓
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
}
