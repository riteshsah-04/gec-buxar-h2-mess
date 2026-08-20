import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const SALT = "gecbuxar-h2-mess-2024";

async function hashPassword(password: string): Promise<string> {
  const enc = new TextEncoder();
  const data = enc.encode(`${SALT}:${password}`);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

const PROFANITY = [
  "fuck", "shit", "bitch", "bastard", "asshole", "dick", "piss",
  "cunt", "motherfucker", "wanker", "slut", "whore", "bollocks",
];

function cleanText(text: string): string {
  let cleaned = text;
  for (const word of PROFANITY) {
    const re = new RegExp(word, "gi");
    cleaned = cleaned.replace(re, "*".repeat(word.length));
  }
  return cleaned;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  const url = new URL(req.url);
  const action = url.searchParams.get("action");

  try {
    // ---- Admin login ----
    if (action === "login") {
      const { username, password } = await req.json();
      if (!username || !password) {
        return json({ error: "Username and password required" }, 400);
      }
      const hash = await hashPassword(password);
      const { data, error } = await supabase
        .from("admin_credentials")
        .select("id, username, role")
        .eq("username", username)
        .eq("password_hash", hash)
        .maybeSingle();
      if (error || !data) {
        return json({ error: "Invalid credentials" }, 401);
      }
      return json({ admin: data });
    }

    // ---- Reply to a review (admin) ----
    if (action === "reply") {
      const { review_id, body, admin_id } = await req.json();
      if (!review_id || !body || !admin_id) {
        return json({ error: "review_id, body, and admin_id required" }, 400);
      }
      const cleanBody = cleanText(String(body).trim());
      if (!cleanBody) {
        return json({ error: "Reply cannot be empty" }, 400);
      }
      const { data, error } = await supabase
        .from("review_replies")
        .insert({ review_id, body: cleanBody, admin_id })
        .select("id, body, created_at")
        .single();
      if (error) {
        return json({ error: "Failed to post reply" }, 500);
      }
      return json({ reply: data });
    }

    // ---- Fetch all reviews with replies (admin dashboard) ----
    if (action === "all-reviews") {
      const { data, error } = await supabase
        .from("reviews")
        .select(
          "id, student_id, meal_date, day_of_week, meal, taste, quantity, hygiene, timing, comment, is_urgent, created_at, review_replies(id, body, created_at)",
        )
        .order("is_urgent", { ascending: false })
        .order("created_at", { ascending: false });
      if (error) {
        return json({ error: "Failed to fetch reviews" }, 500);
      }
      // Resolve student names for admin accountability
      const studentIds = [...new Set((data ?? []).map((r: any) => r.student_id).filter(Boolean))];
      let nameMap: Record<string, string> = {};
      if (studentIds.length) {
        const { data: students } = await supabase
          .from("students")
          .select("id, name, hostel_id, room_number")
          .in("id", studentIds);
        nameMap = Object.fromEntries((students ?? []).map((s: any) => [s.id, `${s.name} (${s.hostel_id} · Rm ${s.room_number})`]));
      }
      const enriched = (data ?? []).map((r: any) => ({
        ...r,
        student_name: nameMap[r.student_id] ?? "Unknown",
      }));
      return json({ reviews: enriched });
    }

    // ---- Analytics aggregates ----
    if (action === "analytics") {
      const { data, error } = await supabase
        .from("reviews")
        .select("meal_date, day_of_week, meal, taste, quantity, hygiene, timing, is_urgent");
      if (error) {
        return json({ error: "Failed to fetch analytics" }, 500);
      }
      const rows = data ?? [];
      const byMeal: Record<string, any> = {};
      const byDay: Record<string, any> = {};
      const daily: Record<string, any> = {};
      let tasteSum = 0, qtySum = 0, hygSum = 0, timSum = 0, count = 0;
      let urgentCount = 0;
      for (const r of rows) {
        count++;
        tasteSum += r.taste; qtySum += r.quantity; hygSum += r.hygiene; timSum += r.timing;
        if (r.is_urgent) urgentCount++;
        const m = byMeal[r.meal] ?? { taste: 0, quantity: 0, hygiene: 0, timing: 0, count: 0 };
        m.taste += r.taste; m.quantity += r.quantity; m.hygiene += r.hygiene; m.timing += r.timing; m.count++;
        byMeal[r.meal] = m;
        const d = byDay[r.day_of_week] ?? { taste: 0, quantity: 0, hygiene: 0, timing: 0, count: 0 };
        d.taste += r.taste; d.quantity += r.quantity; d.hygiene += r.hygiene; d.timing += r.timing; d.count++;
        byDay[r.day_of_week] = d;
        const key = r.meal_date;
        const dd = daily[key] ?? { taste: 0, quantity: 0, hygiene: 0, timing: 0, count: 0 };
        dd.taste += r.taste; dd.quantity += r.quantity; dd.hygiene += r.hygiene; dd.timing += r.timing; dd.count++;
        daily[key] = dd;
      }
      const avg = (s: number, c: number) => (c ? +(s / c).toFixed(2) : 0);
      const finalize = (obj: Record<string, any>) => Object.fromEntries(
        Object.entries(obj).map(([k, v]: [string, any]) => [k, {
          taste: avg(v.taste, v.count), quantity: avg(v.quantity, v.count),
          hygiene: avg(v.hygiene, v.count), timing: avg(v.timing, v.count), count: v.count,
        }]),
      );
      return json({
        totals: { count, urgentCount, taste: avg(tasteSum, count), quantity: avg(qtySum, count), hygiene: avg(hygSum, count), timing: avg(timSum, count) },
        byMeal: finalize(byMeal),
        byDay: finalize(byDay),
        daily: finalize(daily),
      });
    }

    return json({ error: "Unknown action" }, 400);
  } catch (err) {
    return json({ error: (err as Error).message }, 500);
  }
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
