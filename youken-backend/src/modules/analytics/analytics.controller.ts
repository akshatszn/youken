import { Request, Response, NextFunction } from "express";
import { supabase } from "../../core/supabase.client";

export async function getAnalytics(req: Request, res: Response, next: NextFunction) {
  try {
    // Parallel queries
    const [sessionsResult, topMedsResult, insightStatsResult] = await Promise.all([
      // Total session count + recent trend
      supabase.from("sessions").select("id, created_at, normalized_data, insights"),
      // Nothing else yet — derive from sessions
      Promise.resolve(null),
      Promise.resolve(null),
    ]);

    if (sessionsResult.error) throw sessionsResult.error;

    const sessions = sessionsResult.data || [];
    const total = sessions.length;

    // Sessions over last 30 days (daily buckets)
    const now = Date.now();
    const thirtyDays = 30 * 24 * 60 * 60 * 1000;
    const recentSessions = sessions.filter(
      (s) => now - new Date(s.created_at).getTime() < thirtyDays
    );

    // Build daily trend
    const trend: Record<string, number> = {};
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now - i * 24 * 60 * 60 * 1000);
      trend[d.toISOString().slice(0, 10)] = 0;
    }
    for (const s of recentSessions) {
      const day = s.created_at.slice(0, 10);
      if (day in trend) trend[day]++;
    }

    // Medication frequency
    const medFreq: Record<string, number> = {};
    for (const s of sessions) {
      for (const m of (s.normalized_data?.medications || [])) {
        const name = m.name || "Unknown";
        medFreq[name] = (medFreq[name] || 0) + 1;
      }
    }
    const topMedications = Object.entries(medFreq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, count]) => ({ name, count }));

    // Insight severity distribution
    const severityDist = { low: 0, medium: 0, high: 0, critical: 0 };
    for (const s of sessions) {
      for (const ins of (s.insights || [])) {
        const sev = ins.severity as keyof typeof severityDist;
        if (sev in severityDist) severityDist[sev]++;
      }
    }

    // Insight type distribution
    const typeDist: Record<string, number> = {};
    for (const s of sessions) {
      for (const ins of (s.insights || [])) {
        const t = ins.type || "unknown";
        typeDist[t] = (typeDist[t] || 0) + 1;
      }
    }

    // Average medications per session
    const avgMeds = total > 0
      ? sessions.reduce((sum, s) => sum + (s.normalized_data?.medications?.length || 0), 0) / total
      : 0;

    // High-risk sessions (any critical/high insight)
    const highRiskCount = sessions.filter((s) =>
      (s.insights || []).some((i: any) => i.severity === "critical" || i.severity === "high")
    ).length;

    return res.json({
      success: true,
      overview: {
        totalSessions: total,
        sessionsLast30Days: recentSessions.length,
        avgMedicationsPerSession: Math.round(avgMeds * 10) / 10,
        highRiskSessions: highRiskCount,
        highRiskPercentage: total > 0 ? Math.round((highRiskCount / total) * 100) : 0,
      },
      trend: Object.entries(trend).map(([date, count]) => ({ date, count })),
      topMedications,
      insightSeverityDistribution: severityDist,
      insightTypeDistribution: Object.entries(typeDist).map(([type, count]) => ({ type, count })),
    });
  } catch (err) {
    next(err);
  }
}
