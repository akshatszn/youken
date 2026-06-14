import { Request, Response } from "express";
import { supabase } from "../../core/supabase.client";

import { mergeMedications } from "./merge.service";
import { detectInteractions } from "./interactions.service";

export async function reconcileMedications(
  req: Request,
  res: Response
) {
  try {
    const { sessionIds } = req.body;

    if (!sessionIds || !Array.isArray(sessionIds)) {
      return res.status(400).json({
        error: "sessionIds array required",
      });
    }

    // 🔥 FETCH SESSIONS
    const { data: sessions, error } = await supabase
      .from("sessions")
      .select("*")
      .in("id", sessionIds);

    if (error) {
      console.error(error);

      return res.status(500).json({
        error: "Failed to fetch sessions",
      });
    }

    // 🔥 MERGE
    const activeMedications =
      mergeMedications(sessions || []);

    // 🔥 INTERACTIONS
    const interactions =
      detectInteractions(activeMedications);

    return res.json({
      success: true,
      totalSessions: sessions?.length || 0,
      activeMedications,
      interactions,
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      error: "Internal server error",
    });
  }
}