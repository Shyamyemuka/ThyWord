// @ts-nocheck
// supabase/functions/thyword-store/index.ts
// Locked-down Supabase Edge Function for ThyWord shared storage.
// Runs with Supabase's built-in SUPABASE_SERVICE_ROLE_KEY inside Supabase infrastructure,
// so no secret key ever needs to exist in GitHub, Docker, or Vercel.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function timingSafeEqual(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function normalizePhone(raw: unknown): string | null {
  if (!raw) return null;
  const digits = String(raw).replace(/\D/g, "");
  if (digits.length < 10) return null;
  const last10 = digits.slice(-10);
  return /^[6-9]\d{9}$/.test(last10) ? last10 : null;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ ok: false, error: "method_not_allowed" }, 405);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse({ ok: false, error: "server_misconfigured" }, 500);
  }

  const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  try {
    const contentType = req.headers.get("content-type") || "";

    // -------------------------------------------------------------------------
    // Multipart FormData path: create_reference (includes audio file upload)
    // -------------------------------------------------------------------------
    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      const action = String(form.get("action") || "");
      if (action !== "create_reference") {
        return jsonResponse({ ok: false, error: "bad_request", message: "Unsupported form action" }, 400);
      }

      const refId = String(form.get("id") || "");
      const workerId = String(form.get("workerId") || "");
      const phoneHash = String(form.get("phoneHash") || "");
      const employerPhone = String(form.get("employerPhone") || "");
      const transcript = String(form.get("transcript") || "").slice(0, 1000);
      const languageCode = String(form.get("languageCode") || "hi-IN");
      const durationS = Math.round(Number(form.get("durationS") || 0));
      const monthsWorkedRaw = form.get("monthsWorked");
      const monthsWorked =
        monthsWorkedRaw !== null && monthsWorkedRaw !== "" ? Number(monthsWorkedRaw) : null;
      const employerLocalityRaw = form.get("employerLocality");
      const employerLocality = employerLocalityRaw ? String(employerLocalityRaw).trim() : null;
      const reviewerNameRaw = form.get("reviewerName");
      const reviewerName = reviewerNameRaw ? String(reviewerNameRaw).trim().slice(0, 60) : "";
      const ratingRaw = form.get("rating");
      const parsedRating = ratingRaw !== null && ratingRaw !== "" ? Number(ratingRaw) : 5;
      const rating = Number.isFinite(parsedRating) ? Math.min(5, Math.max(1, Math.round(parsedRating * 2) / 2)) : 5;
      const audio = form.get("audio");

      if (!refId || !workerId || !phoneHash || !(audio instanceof File)) {
        return jsonResponse({ ok: false, error: "bad_request", message: "Missing required fields" }, 400);
      }

      if (audio.size > 2 * 1024 * 1024) {
        return jsonResponse({ ok: false, error: "too_large", message: "Audio must be under 2 MB" }, 413);
      }

      // 1. Verify worker exists & check self-reference
      const { data: worker, error: workerErr } = await supabaseAdmin
        .from("workers")
        .select("id, phone")
        .eq("id", workerId)
        .maybeSingle();

      if (workerErr || !worker) {
        return jsonResponse({ ok: false, error: "not_found", message: "Card not found" }, 404);
      }

      const normWorkerPhone = normalizePhone(worker.phone);
      const normEmpPhone = normalizePhone(employerPhone);
      if (normWorkerPhone && normEmpPhone && normWorkerPhone === normEmpPhone) {
        return jsonResponse(
          { ok: false, error: "self_reference", message: "You cannot add a reference to your own card." },
          400
        );
      }

      // 2. Check duplicate phone_hash
      const { data: existingRef } = await supabaseAdmin
        .from("references")
        .select("id")
        .eq("worker_id", workerId)
        .eq("phone_hash", phoneHash)
        .maybeSingle();

      if (existingRef) {
        return jsonResponse(
          { ok: false, error: "duplicate", message: "A reference from this phone number already exists." },
          409
        );
      }

      // 3. Upload audio to reference-audio bucket
      const mime = (audio.type || "audio/webm").split(";")[0];
      const extMap: Record<string, string> = {
        "audio/webm": "webm",
        "audio/mp4": "mp4",
        "audio/ogg": "ogg",
        "audio/wav": "wav",
        "audio/mpeg": "mp3",
      };
      const ext = extMap[mime] || "webm";
      const storagePath = `${workerId}/${refId}.${ext}`;
      const audioBytes = new Uint8Array(await audio.arrayBuffer());

      const { error: uploadErr } = await supabaseAdmin.storage
        .from("reference-audio")
        .upload(storagePath, audioBytes, {
          contentType: mime,
          upsert: true,
        });

      if (uploadErr) {
        return jsonResponse(
          { ok: false, error: "storage_error", message: uploadErr.message },
          500
        );
      }

      const { data: pubData } = supabaseAdmin.storage
        .from("reference-audio")
        .getPublicUrl(storagePath);

      const audioUrl = pubData.publicUrl;

      // 4. Insert reference row
      const { error: insertErr } = await supabaseAdmin.from("references").insert({
        id: refId,
        worker_id: workerId,
        audio_url: audioUrl,
        audio_path: storagePath,
        transcript,
        language_code: languageCode,
        duration_s: durationS,
        months_worked: monthsWorked,
        employer_locality: employerLocality,
        reviewer_name: reviewerName,
        rating,
        phone_hash: phoneHash,
        created_at: new Date().toISOString(),
      });

      if (insertErr) {
        await supabaseAdmin.storage.from("reference-audio").remove([storagePath]);
        const isUniqueViolation = insertErr.code === "23505";
        return jsonResponse(
          {
            ok: false,
            error: isUniqueViolation ? "duplicate" : "db_error",
            message: isUniqueViolation
              ? "A reference from this phone number already exists."
              : insertErr.message,
          },
          isUniqueViolation ? 409 : 500
        );
      }

      return jsonResponse({ ok: true, referenceId: refId, audioUrl }, 201);
    }

    // -------------------------------------------------------------------------
    // JSON actions: create_worker | get_worker | delete_worker | check_duplicate_reference
    // -------------------------------------------------------------------------
    const body = await req.json();
    const action = body?.action;

    if (action === "create_worker") {
      const w = body.worker;
      if (!w || !w.id || !w.owner_token_hash) {
        return jsonResponse({ ok: false, error: "bad_request" }, 400);
      }

      const { error } = await supabaseAdmin.from("workers").insert({
        id: w.id,
        name: w.name,
        skills: w.skills || [],
        experience_years: w.experience_years,
        area: w.area,
        availability: w.availability || {},
        pay_amount: w.pay_amount,
        pay_unit: w.pay_unit,
        phone: w.phone,
        language_code: w.language_code || "hi-IN",
        transcript: w.transcript || "",
        owner_token_hash: w.owner_token_hash,
        created_at: w.created_at || new Date().toISOString(),
      });

      if (error) {
        return jsonResponse({ ok: false, error: "db_error", message: error.message }, 500);
      }

      return jsonResponse({ ok: true, id: w.id }, 201);
    }

    if (action === "get_worker") {
      const id = body?.id;
      if (!id) return jsonResponse({ ok: false, error: "bad_request" }, 400);

      const { data: worker, error: workerErr } = await supabaseAdmin
        .from("workers")
        .select(
          "id, name, skills, experience_years, area, availability, pay_amount, pay_unit, phone, language_code, transcript, created_at"
        )
        .eq("id", id)
        .maybeSingle();

      if (workerErr || !worker) {
        return jsonResponse({ ok: false, error: "not_found" }, 404);
      }

      const { data: refs } = await supabaseAdmin
        .from("references")
        .select(
          "id, worker_id, audio_url, transcript, language_code, duration_s, months_worked, employer_locality, reviewer_name, rating, created_at"
        )
        .eq("worker_id", id)
        .order("created_at", { ascending: false });

      const safeCard = {
        id: worker.id,
        name: worker.name,
        skills: worker.skills || [],
        experienceYears: worker.experience_years,
        area: worker.area,
        availability: worker.availability || {},
        pay: { amount: worker.pay_amount, unit: worker.pay_unit },
        phone: worker.phone,
        languageCode: worker.language_code,
        transcript: worker.transcript || "",
        createdAt: worker.created_at,
      };

      const safeReferences = (refs || []).map((r) => ({
        id: r.id,
        cardId: r.worker_id,
        audioUrl: r.audio_url,
        transcript: r.transcript || "",
        languageCode: r.language_code,
        durationS: r.duration_s,
        monthsWorked: r.months_worked,
        employerLocality: r.employer_locality,
        reviewerName: r.reviewer_name || "",
        rating: r.rating != null ? Number(r.rating) : 5,
        createdAt: r.created_at,
      }));

      return jsonResponse({ ok: true, card: safeCard, references: safeReferences }, 200);
    }

    if (action === "delete_worker") {
      const id = body?.id;
      const providedHash = body?.owner_token_hash;
      if (!id || !providedHash) {
        return jsonResponse({ ok: false, error: "forbidden" }, 403);
      }

      const { data: worker } = await supabaseAdmin
        .from("workers")
        .select("owner_token_hash")
        .eq("id", id)
        .maybeSingle();

      if (!worker) {
        return jsonResponse({ ok: false, error: "not_found" }, 404);
      }

      if (!timingSafeEqual(providedHash, worker.owner_token_hash)) {
        return jsonResponse({ ok: false, error: "forbidden" }, 403);
      }

      const { data: refs } = await supabaseAdmin
        .from("references")
        .select("audio_path")
        .eq("worker_id", id);

      if (refs && refs.length > 0) {
        const paths = refs.map((r) => r.audio_path).filter(Boolean);
        if (paths.length > 0) {
          await supabaseAdmin.storage.from("reference-audio").remove(paths);
        }
      }

      const { error: delErr } = await supabaseAdmin.from("workers").delete().eq("id", id);
      if (delErr) {
        return jsonResponse({ ok: false, error: "db_error", message: delErr.message }, 500);
      }

      return jsonResponse({ ok: true }, 200);
    }

    if (action === "check_duplicate_reference") {
      const workerId = body?.workerId;
      const phoneHash = body?.phoneHash;
      if (!workerId || !phoneHash) {
        return jsonResponse({ ok: false, error: "bad_request" }, 400);
      }

      const { data } = await supabaseAdmin
        .from("references")
        .select("id")
        .eq("worker_id", workerId)
        .eq("phone_hash", phoneHash)
        .maybeSingle();

      return jsonResponse({ ok: true, duplicate: Boolean(data) }, 200);
    }

    return jsonResponse({ ok: false, error: "unknown_action" }, 400);
  } catch (err) {
    return jsonResponse(
      { ok: false, error: "server_error", message: String(err) },
      500
    );
  }
});
