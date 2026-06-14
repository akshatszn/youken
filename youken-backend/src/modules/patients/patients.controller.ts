import { Request, Response, NextFunction } from "express";
import { supabase } from "../../core/supabase.client";
import { AppError } from "../../middleware/error.middleware";

export async function createPatient(req: Request, res: Response, next: NextFunction) {
  try {
    const { name, dob, gender, mrn, phone, email, notes } = req.body;

    if (!name) throw new AppError("Patient name is required", 400);

    const { data, error } = await supabase
      .from("patients")
      .insert([{ name, dob, gender, mrn, phone, email, notes }])
      .select()
      .single();

    if (error) throw new AppError(error.message, 500);

    return res.status(201).json({ success: true, patient: data });
  } catch (err) {
    next(err);
  }
}

export async function getPatients(req: Request, res: Response, next: NextFunction) {
  try {
    const { search, limit = "50", offset = "0" } = req.query;

    let query = supabase
      .from("patients")
      .select("*, sessions(id, created_at, normalized_data, insights)", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(parseInt(offset as string), parseInt(offset as string) + parseInt(limit as string) - 1);

    if (search) {
      query = query.ilike("name", `%${search}%`);
    }

    const { data, error, count } = await query;

    if (error) throw new AppError(error.message, 500);

    return res.json({ success: true, patients: data, total: count });
  } catch (err) {
    next(err);
  }
}

export async function getPatient(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;

    const { data: patient, error } = await supabase
      .from("patients")
      .select("*")
      .eq("id", id)
      .single();

    if (error || !patient) throw new AppError("Patient not found", 404);

    // Fetch all sessions for this patient
    const { data: sessions } = await supabase
      .from("sessions")
      .select("id, created_at, normalized_data, insights, file_name")
      .eq("patient_id", id)
      .order("created_at", { ascending: false });

    // Build medication timeline
    const medTimeline: any[] = [];
    for (const s of (sessions || [])) {
      for (const m of (s.normalized_data?.medications || [])) {
        medTimeline.push({
          sessionId: s.id,
          date: s.created_at,
          medication: m,
        });
      }
    }

    // Deduplicate current medications (latest session's list)
    const latestMeds = sessions?.[0]?.normalized_data?.medications || [];

    return res.json({
      success: true,
      patient: {
        ...patient,
        sessions: sessions || [],
        medicationTimeline: medTimeline,
        currentMedications: latestMeds,
        sessionCount: sessions?.length || 0,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function updatePatient(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const updates = req.body;

    delete updates.id;
    delete updates.created_at;

    const { data, error } = await supabase
      .from("patients")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) throw new AppError(error.message, 500);
    if (!data) throw new AppError("Patient not found", 404);

    return res.json({ success: true, patient: data });
  } catch (err) {
    next(err);
  }
}

export async function deletePatient(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;

    const { error } = await supabase.from("patients").delete().eq("id", id);

    if (error) throw new AppError(error.message, 500);

    return res.json({ success: true, message: "Patient deleted" });
  } catch (err) {
    next(err);
  }
}
