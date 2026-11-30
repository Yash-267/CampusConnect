import { Link } from "react-router-dom";
import { ArrowUpRight, Calendar, Clock, Flame, Sparkles, Users } from "lucide-react";
import SkillBadges from "./SkillBadges.jsx";
import { getSkillMatch } from "../utils/skillMatch.js";

export default function ProjectCard({ project, userSkills = [] }) {
  const short =
    project.description?.length > 115
      ? `${project.description.slice(0, 115)}...`
      : project.description;

  const platformMembers = project.members?.length || 0;
  const existingMembers = project.existingMembersCount || 0;
  const totalMembers = existingMembers + platformMembers;
  const teamSize = project.teamSize || 0;
  const spotsLeft = Math.max(0, teamSize - totalMembers);
  const fillPercent = teamSize > 0 ? Math.round((totalMembers / teamSize) * 100) : 0;

  // Deadline calculations
  const daysLeft = project.deadline
    ? Math.ceil((new Date(project.deadline) - new Date()) / (1000 * 60 * 60 * 24))
    : null;
  const isEndingSoon = daysLeft !== null && daysLeft >= 0 && daysLeft <= 5;

  const deadlineDate = project.deadline
    ? new Date(project.deadline).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
      })
    : null;

  // Calculate skill match if user skills are available
  const hasUserSkills = Array.isArray(userSkills) && userSkills.length > 0;
  const required = project.requiredSkills || [];
  const match = hasUserSkills ? getSkillMatch(userSkills, required) : null;

  const creatorName = project.creatorId?.name || "Student";
  const creatorInitials = creatorName
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const isOneSlotLeft = project.isOpen && spotsLeft === 1;

  return (
    <Link
      to={`/projects/${project._id}`}
      className="group relative flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-[#FFD700] hover:shadow-lg hover:shadow-slate-200/50"
    >
      <div>
        {/* Top Badges & Urgency Row */}
        <div className="mb-3 flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 border border-slate-200/60">
              {project.category}
            </span>
            {project.mode && (
              <span className="rounded-lg bg-slate-50 border border-slate-200/80 px-2 py-1 text-[11px] font-medium text-slate-600">
                {project.mode}
              </span>
            )}
            {project.stage && (
              <span className="rounded-lg bg-slate-50 border border-slate-200/80 px-2 py-1 text-[11px] font-medium text-slate-600">
                {project.stage}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            {/* Dynamic Urgency Pills */}
            {isOneSlotLeft ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 border border-rose-200 animate-pulse">
                <Flame size={12} className="text-rose-500 fill-rose-500" />
                1 Slot Left
              </span>
            ) : isEndingSoon ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700 border border-amber-200">
                <Clock size={11} className="text-amber-500" />
                {daysLeft === 0 ? "Due Today" : `${daysLeft}d left`}
              </span>
            ) : null}

            {match && required.length > 0 && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  match.percent >= 70
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : match.percent >= 40
                    ? "bg-amber-50 text-amber-700 border border-amber-200"
                    : "bg-slate-100 text-slate-600 border border-slate-200"
                }`}
                title={`${match.matched.length} of ${required.length} required skills matched`}
              >
                <Sparkles size={11} className="text-amber-500" />
                {match.percent}%
              </span>
            )}

            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                project.isOpen
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                  : "bg-slate-100 text-slate-400"
              }`}
            >
              {project.isOpen ? "Open" : "Closed"}
            </span>
          </div>
        </div>

        {/* Title */}
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-bold text-slate-900 group-hover:text-[#00072D] transition-colors leading-snug">
            {project.title}
          </h3>
          <ArrowUpRight
            size={16}
            className="text-slate-300 group-hover:text-slate-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all flex-shrink-0 mt-0.5"
          />
        </div>

        {/* Role Recruitment Highlight */}
        {project.targetRole && (
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-[#00072D]/5 px-2.5 py-1 text-xs font-semibold text-[#00072D]">
            <span className="text-slate-500 font-normal">Target:</span>
            {project.targetRole}
          </div>
        )}

        {/* Description */}
        <p className="mt-2 text-xs leading-relaxed text-slate-500">{short}</p>

        {/* Category-Themed Skills Badges with Match Highlight */}
        <div className="mt-3.5">
          <SkillBadges
            skills={project.requiredSkills}
            matchedSkills={match?.matched || []}
          />
        </div>
      </div>

      <div>
        {/* Team Avatars & Progress Indicator */}
        <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/80 p-3">
          <div className="flex items-center justify-between mb-2">
            {/* Visual Overlapping Avatars Stack */}
            <div className="flex items-center -space-x-1.5 overflow-hidden">
              <div
                className="flex h-6 w-6 items-center justify-center rounded-full bg-[#00072D] text-[10px] font-bold text-amber-400 ring-2 ring-white shadow-2xs"
                title={`Project Lead: ${creatorName}`}
              >
                {creatorInitials}
              </div>
              {Array.from({ length: Math.min(3, totalMembers - 1) }).map((_, idx) => (
                <div
                  key={idx}
                  className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-[10px] font-semibold text-slate-600 ring-2 ring-white"
                  title="Team Member"
                >
                  <Users size={11} />
                </div>
              ))}
              {spotsLeft > 0 && (
                <div
                  className="flex h-6 w-6 items-center justify-center rounded-full border border-dashed border-slate-300 bg-white text-[9px] font-bold text-slate-400 ring-2 ring-white"
                  title={`${spotsLeft} open slot(s)`}
                >
                  +{spotsLeft}
                </div>
              )}
            </div>

            <div className="text-right">
              {project.isOpen && spotsLeft > 0 ? (
                <span className="text-[11px] font-bold text-slate-900">
                  {spotsLeft} spot{spotsLeft !== 1 ? "s" : ""} left
                </span>
              ) : (
                <span className="text-[11px] font-semibold text-slate-400">Team full</span>
              )}
              <p className="text-[10px] text-slate-400">
                {totalMembers} / {teamSize} filled
              </p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                fillPercent >= 100
                  ? "bg-slate-400"
                  : fillPercent >= 75
                  ? "bg-rose-500"
                  : fillPercent >= 50
                  ? "bg-amber-400"
                  : "bg-[#00072D]"
              }`}
              style={{ width: `${Math.min(100, fillPercent)}%` }}
            />
          </div>
        </div>

        {/* Footer Meta */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 pt-1 border-t border-slate-100">
          {deadlineDate ? (
            <span className="inline-flex items-center gap-1 text-slate-500 font-medium">
              <Calendar size={12} className="text-slate-400" />
              Due {deadlineDate}
            </span>
          ) : (
            <span className="text-slate-400">Flexible timeline</span>
          )}

          {project.creatorId?.name && (
            <span className="text-slate-500 font-medium truncate max-w-[170px]" title={project.creatorId.name}>
              by {project.creatorId.name}
              {project.creatorId.college ? ` · ${project.creatorId.college.split(" ")[0]}` : ""}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
