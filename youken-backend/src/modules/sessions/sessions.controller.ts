import { Request, Response, NextFunction } from "express";
import { supabase } from "../../core/supabase.client";
import { AppError } from "../../middleware/error.middleware";

export async function getAllSessions(req: Request, res: Response, next: NextFunction) {
  try {
    const { limit = "50", offset = "0", patientId } = req.query;
    let query = supabase
      .from("sessions")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(parseInt(offset as string), parseInt(offset as string) + parseInt(limit as string) - 1);
    if (patientId) query = query.eq("patient_id", patientId);
    const { data, error, count } = await query;
    if (error) throw new AppError(error.message, 500);
    return res.json({ success: true, count, sessions: data });
  } catch (err) { next(err); }
}

export async function getSession(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { data, error } = await supabase.from("sessions").select("*").eq("id", id).single();
    if (error || !data) throw new AppError("Session not found", 404);
    return res.json({ success: true, session: data });
  } catch (err) { next(err); }
}

export async function deleteSession(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { error } = await supabase.from("sessions").delete().eq("id", id);
    if (error) throw new AppError(error.message, 500);
    return res.json({ success: true });
  } catch (err) { next(err); }
}
