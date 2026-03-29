import { NextRequest } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { createClient } from '@/lib/supabase/server';
import sharp from 'sharp';

export const maxDuration = 120;
export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

const BULK_EXTRACTION_PROMPT = `You are analyzing a directory or contact sheet listing New Hampshire municipalities.

Extract every municipality. Return a compact JSON array — only include fields that have actual values, skip nulls entirely:

[{"town_name":"...","county":"...","dpw_name":"...","dpw_phone":"...","dpw_direct_phone":"...","dpw_cell_phone":"...","dpw_email":"...","dpw_website":"...","inspector_name":"...","inspector_phone":"...","inspector_cell_phone":"...","inspector_email":"..."},...]

Rules:
- Omit any field that is null or unknown — do not include null values
- Use short compact JSON, no pretty-printing
- Include every municipality found
- Return ONLY the JSON array, no markdown, no explanation`;

const SPREADSHEET_EXTRACTION_PROMPT = `You are receiving tab-separated spreadsheet data containing New Hampshire town/municipality information. The first line contains column headers.

Map each data row to a town object using ONLY these exact JSON field names:

town_name        — municipality name (string)
county           — NH county, no "County" suffix (string)
dpw_name         — DPW director or superintendent full name (string)
dpw_title        — DPW contact's job title, e.g. "Public Works Director" (string)
dpw_phone        — main DPW/highway department telephone number (string)
dpw_direct_phone — direct/office phone for the named DPW contact (string)
dpw_cell_phone   — cell/mobile phone for the named DPW contact (string)
dpw_email        — main DPW/highway email (string)
dpw_website      — DPW or town hall website URL (string)
inspector_name   — permit inspector full name (string)
inspector_title  — inspector's job title, e.g. "City Engineer", "Building Inspector" (string)
inspector_phone  — inspector direct/office phone (string)
inspector_cell_phone — inspector cell/mobile phone (string)
inspector_email  — inspector email (string)
permits              — array of ALL permit types found, e.g.:
                       [{"permit_type":"Road Opening","cost":150,"cost_unit":"flat","notes":""},
                        {"permit_type":"Excavation","cost":75,"cost_unit":"flat"},
                        {"permit_type":"Sewer Connection","cost":200,"cost_unit":"flat"},
                        {"permit_type":"Water Connection","cost":200,"cost_unit":"flat"},
                        {"permit_type":"Driveway / Curb Cut","cost":50,"cost_unit":"flat"},
                        {"permit_type":"Blasting","cost":100,"cost_unit":"flat"}]
                       cost_unit options: flat, per_sqft, per_lf, per_day, other
                       Include EVERY permit fee listed, do not filter or omit any
has_municipal_sewer  — true/false boolean
has_municipal_water  — true/false boolean
sewer_district_name  — name of sewer district (string)
water_district_name  — name of water or private water district (string)
cutback_inches       — pavement cutback inches, number only
saw_cut_required     — true/false boolean
infrared_required    — true/false boolean
base_course_spec     — base course pavement spec (string)
surface_course_spec  — surface course pavement spec (string)
temp_patch_max_days  — max days for temp patch, number only
town_does_final_paving — true/false boolean
asphalt_cost_low     — low asphalt cost estimate per sqft, number only
asphalt_cost_high    — high asphalt cost estimate per sqft, number only
traffic_detail_required — true/false boolean
traffic_min_officers    — minimum officers required, number only
notes                — any other relevant notes (string)

Rules:
- Return a JSON array, one object per data row
- Omit fields that have no value — never include null, empty string, or 0 for unknown
- county must be the county name only (e.g. "Merrimack" not "Merrimack County")
- For booleans: yes/true/y/1 → true, no/false/n/0 → false
- For numbers: strip $ signs and commas, return bare number
- Keep phone numbers exactly as they appear in the spreadsheet
- Skip any row that has no town_name
- Return ONLY the JSON array, no markdown, no explanation`;

const EXTRACTION_PROMPT = `You are analyzing a municipal specification document, permit fee schedule, or engineering standard from a New Hampshire town or city.

Extract ALL of the following data fields if present. Return a valid JSON object with these exact field names (use null for missing fields):

{
  "town_name": string,
  "county": string,
  "dpw_name": string,
  "dpw_phone": string,
  "dpw_direct_phone": string,
  "dpw_cell_phone": string,
  "dpw_email": string,
  "dpw_website": string,
  "inspector_name": string,
  "inspector_phone": string,
  "inspector_cell_phone": string,
  "inspector_email": string,
  "permits": [{"permit_type": string, "cost": number, "cost_unit": "flat"|"per_sqft"|"per_lf"|"per_day"|"other", "notes": string}],
  "has_municipal_sewer": boolean,
  "has_municipal_water": boolean,
  "sewer_district_name": string,
  "water_district_name": string,
  "cutback_inches": number,
  "saw_cut_required": boolean,
  "infrared_required": boolean,
  "base_course_spec": string,
  "surface_course_spec": string,
  "temp_patch_max_days": number,
  "town_does_final_paving": boolean,
  "asphalt_cost_low": number,
  "asphalt_cost_high": number,
  "traffic_detail_required": boolean,
  "traffic_min_officers": number,
  "notes": string,
  "anomalies": [
    {
      "anomaly_type": string,
      "alert_level": "red"|"orange"|"blue",
      "title": string,
      "description": string,
      "applies_to_water": boolean,
      "applies_to_sewer": boolean,
      "applies_to_roadway": boolean,
      "applies_to_yard": boolean,
      "potential_extra_cost": number,
      "contact_name": string,
      "contact_phone": string
    }
  ]
}

Contact field mapping rules:
- dpw_name/dpw_phone/dpw_direct_phone/dpw_cell_phone: the primary DPW/Highway superintendent or director
- inspector_name/inspector_phone/inspector_cell_phone: the permit inspector or engineer
- If a document (including business cards) contains ADDITIONAL named contacts beyond the primary DPW and inspector, return them as an "additional_contacts" array: [{"department": string, "name": string, "title": string, "phone": string, "cell_phone": string, "email": string}]
- notes field: ONLY for pavement specs, construction requirements, or unusual regulatory rules that affect excavation or plumbing contractors. Do NOT put contact information, business card data, or directory listings in notes.

Return ONLY valid JSON, no markdown, no explanation. Omit fields that are null or unknown — do not include null values.`;

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  if (profile?.role !== 'admin') return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 });

  const formData = await request.formData();
  const rawText = formData.get('text') as string | null;
  const file = formData.get('file') as File | null;
  const bulk = formData.get('bulk') === 'true';
  const isSpreadsheet = formData.get('type') === 'spreadsheet';

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const encoder = new TextEncoder();
  let accumulated = '';
  let logFileName = 'pasted-text';

  // Build message content — text mode is much faster than file/PDF mode
  let messageContent: Anthropic.MessageParam['content'];

  if (rawText && rawText.trim().length > 0) {
    // Fast path: plain text pasted from a PDF or typed doc
    logFileName = isSpreadsheet ? 'spreadsheet' : bulk ? 'bulk-extract' : 'pasted-text';
    const prompt = isSpreadsheet ? SPREADSHEET_EXTRACTION_PROMPT : bulk ? BULK_EXTRACTION_PROMPT : EXTRACTION_PROMPT;
    messageContent = `${prompt}\n\nSpreadsheet data:\n\n${rawText.trim()}`;
  } else if (file) {
    const isPdf = file.type === 'application/pdf';
    const isImage = file.type.startsWith('image/');
    if (!isPdf && !isImage) {
      return new Response(JSON.stringify({ error: 'Only PDF and image files are supported' }), { status: 400 });
    }
    const PDF_MAX = 20 * 1024 * 1024;
    const IMAGE_MAX = 50 * 1024 * 1024; // we'll compress down to <5 MB
    const hardMax = isImage ? IMAGE_MAX : PDF_MAX;
    if (file.size > hardMax) {
      const msg = isImage
        ? `Image is ${(file.size / 1024 / 1024).toFixed(1)} MB — maximum is 50 MB.`
        : `File is ${(file.size / 1024 / 1024).toFixed(1)} MB — try the Paste Text tab instead: open the PDF, Select All, Copy, then paste here. Much faster.`;
      return new Response(JSON.stringify({ error: msg }), { status: 400, headers: { 'Content-Type': 'application/json' } });
    }
    let buffer = Buffer.from(await file.arrayBuffer());
    // Auto-compress images that exceed Anthropic's 5 MB limit
    const ANTHROPIC_IMAGE_LIMIT = 5 * 1024 * 1024;
    if (isImage && buffer.length > ANTHROPIC_IMAGE_LIMIT) {
      buffer = await sharp(buffer)
        .jpeg({ quality: 85 })
        .toBuffer();
      // If still too large, reduce quality further
      if (buffer.length > ANTHROPIC_IMAGE_LIMIT) {
        buffer = await sharp(buffer)
          .jpeg({ quality: 60 })
          .toBuffer();
      }
    }
    const base64 = buffer.toString('base64');
    const mediaType = isPdf ? 'application/pdf' : (isImage && buffer.length < file.size ? 'image/jpeg' : file.type) as 'image/jpeg' | 'image/png' | 'image/webp' | 'application/pdf';
    logFileName = file.name;
    messageContent = [
      {
        type: isPdf ? 'document' : 'image',
        source: { type: 'base64', media_type: mediaType, data: base64 },
      } as Anthropic.DocumentBlockParam | Anthropic.ImageBlockParam,
      { type: 'text', text: EXTRACTION_PROMPT },
    ];
  } else {
    return new Response(JSON.stringify({ error: 'Provide text or a file' }), { status: 400 });
  }

  const readable = new ReadableStream({
    async start(controller) {
      try {
        const stream = client.messages.stream({
          model: 'claude-sonnet-4-6',
          max_tokens: 16000,
          messages: [{ role: 'user', content: messageContent }],
        });

        for await (const chunk of stream) {
          if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
            accumulated += chunk.delta.text;
            controller.enqueue(encoder.encode(chunk.delta.text));
          }
        }

        const start = Math.min(...['[', '{'].map(c => accumulated.indexOf(c)).filter(i => i !== -1));
        const end = Math.max(accumulated.lastIndexOf(']'), accumulated.lastIndexOf('}'));
        const cleaned = start !== Infinity && end !== -1 ? accumulated.slice(start, end + 1) : accumulated.trim();
        try {
          const extracted = JSON.parse(cleaned);
          if (Array.isArray(extracted)) {
            // Bulk: log each town separately
            await supabase.from('extraction_logs').insert(
              extracted.map((t: Record<string, unknown>) => ({
                file_name: logFileName,
                town_name: t.town_name ?? null,
                extracted_data: t,
                saved_to_db: false,
              }))
            );
          } else {
            await supabase.from('extraction_logs').insert({
              file_name: logFileName,
              town_name: extracted.town_name ?? null,
              extracted_data: extracted,
              saved_to_db: false,
            });
          }
        } catch { /* parse failed — frontend will show error */ }

        controller.close();
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        controller.enqueue(encoder.encode(`\n__ERROR__:${msg}`));
        controller.close();
      }
    },
  });

  return new Response(readable, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
