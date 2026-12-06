import { RISKS, type LaunchMilestone } from '../data/roadmapData';

export type HealthStatusLabel = 'Healthy' | 'On Track' | 'Watch';

export interface ProjectHealthMetrics {
  totalMilestones: number;
  doneCount: number;
  inProgressCount: number;
  plannedCount: number;
  completionPct: number;
  weightedProgress: number;
  totalRisks: number;
  highRiskCount: number;
  mediumRiskCount: number;
  increasedCount: number;
  decreasedCount: number;
  stableCount: number;
  avgExposure: number;
  netImpactDelta: number;
  healthScore: number;
  healthStatus: HealthStatusLabel;
  upcomingPriority: LaunchMilestone[];
  remainingMajorCount: number;
  remainingCount: number;
}

export function computeProjectHealthMetrics(
  milestones: LaunchMilestone[]
): ProjectHealthMetrics {
  const totalMilestones = milestones.length;
  const doneCount = milestones.filter((m) => m.status === 'Done').length;
  const inProgressCount = milestones.filter((m) => m.status === 'In Progress').length;
  const plannedCount = totalMilestones - doneCount - inProgressCount;
  const completionPct =
    totalMilestones > 0 ? Math.round((doneCount / totalMilestones) * 100) : 0;
  const weightedProgress =
    totalMilestones > 0
      ? Math.round(((doneCount + inProgressCount * 0.45) / totalMilestones) * 100)
      : 0;

  const totalRisks = RISKS.length;
  const highRiskCount = RISKS.filter((r) => r.severity === 'High').length;
  const mediumRiskCount = totalRisks - highRiskCount;
  const increasedCount = RISKS.filter((r) => r.trend === 'increased').length;
  const decreasedCount = RISKS.filter((r) => r.trend === 'decreased').length;
  const stableCount = RISKS.filter((r) => r.trend === 'stable').length;

  const avgExposure =
    totalRisks > 0
      ? Math.round(
          RISKS.reduce((sum, r) => sum + (r.probability * r.impactScore) / 100, 0) /
            totalRisks
        )
      : 0;

  const netImpactDelta = RISKS.reduce(
    (sum, r) => sum + (r.impactScore - r.previousImpactScore),
    0
  );

  const rawScore =
    58 +
    weightedProgress * 0.32 +
    Math.max(0, (55 - avgExposure) * 0.45) +
    (decreasedCount - increasedCount) * 2 +
    (netImpactDelta < 0 ? 2 : netImpactDelta > 0 ? -2 : 0);

  const healthScore = Math.max(0, Math.min(100, Math.round(rawScore)));
  const healthStatus: HealthStatusLabel =
    healthScore >= 82 ? 'Healthy' : healthScore >= 68 ? 'On Track' : 'Watch';

  const remaining = milestones.filter((m) => m.status !== 'Done');
  const upcomingPriority = [...remaining]
    .sort((a, b) => {
      if (a.major !== b.major) return a.major ? -1 : 1;
      if (a.status !== b.status) {
        if (a.status === 'In Progress') return -1;
        if (b.status === 'In Progress') return 1;
      }
      return 0;
    })
    .slice(0, 3);

  const remainingMajorCount = remaining.filter((m) => m.major).length;

  return {
    totalMilestones,
    doneCount,
    inProgressCount,
    plannedCount,
    completionPct,
    weightedProgress,
    totalRisks,
    highRiskCount,
    mediumRiskCount,
    increasedCount,
    decreasedCount,
    stableCount,
    avgExposure,
    netImpactDelta,
    healthScore,
    healthStatus,
    upcomingPriority,
    remainingMajorCount,
    remainingCount: remaining.length,
  };
}
