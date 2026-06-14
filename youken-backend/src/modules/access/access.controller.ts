import { Request, Response, NextFunction } from "express";
import { supabase } from "../../core/supabase.client";
import { AppError } from "../../middleware/error.middleware";

export async function createAccessRequest(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { email, org } = req.body;

    if (!email || typeof email !== "string") {
      throw new AppError("Email is required", 400);
    }

    // Basic email format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new AppError("Invalid email address", 400);
    }

    // Check for duplicate within last 24h (prevent spam)
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { data: existing } = await supabase
      .from("access_requests")
      .select("id")
      .eq("email", email.toLowerCase().trim())
      .gte("created_at", since)
      .single();

    if (existing) {
      // Return success anyway — don't leak whether they already submitted
      return res.json({
        success: true,
        message: "Request received. We'll be in touch within 48 hours.",
      });
    }

    const { error } = await supabase.from("access_requests").insert([
      {
        email: email.toLowerCase().trim(),
        org: org?.trim() || null,
        source: "landing_page",
      },
    ]);

    if (error) throw new AppError(error.message, 500);

    console.log(`[ACCESS REQUEST] ${email} — ${org || "no org"}`);

    return res.status(201).json({
      success: true,
      message: "Request received. We'll be in touch within 48 hours.",
    });
  } catch (err) {
    next(err);
  }
}

export async function getAccessRequests(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { data, error } = await supabase
      .from("access_requests")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw new AppError(error.message, 500);

    return res.json({ success: true, requests: data, total: data?.length || 0 });
  } catch (err) {
    next(err);
  }
}
