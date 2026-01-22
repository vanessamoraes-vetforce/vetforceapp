import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Input validation constants
const MAX_DISPLAY_NAME_LENGTH = 100;
const MAX_ACHIEVEMENT_NAME_LENGTH = 200;
const MAX_CERTIFICATE_TYPE_LENGTH = 50;
const MAX_AVATAR_KEY_LENGTH = 100;
const MAX_LEVEL = 1000;
const MAX_XP = 10000000;
const MAX_STREAK = 3650; // 10 years
const MAX_RANK = 1000000;

const VALID_TYPES = ['ranking', 'certificate', 'achievement', 'streak'] as const;
const VALID_FORMATS = ['square', 'story'] as const;

// Sanitize string to prevent injection in AI prompts
function sanitizeString(str: string | undefined, maxLength: number): string {
  if (!str) return '';
  // Remove any potential control characters and limit length
  return str
    .replace(/[\x00-\x1F\x7F]/g, '') // Remove control characters
    .replace(/[<>{}[\]\\]/g, '') // Remove potentially dangerous chars
    .trim()
    .slice(0, maxLength);
}

// Validate and clamp numeric values
function validateNumber(value: unknown, min: number, max: number, defaultValue: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return defaultValue;
  }
  return Math.max(min, Math.min(max, Math.floor(value)));
}

interface ShareImageRequest {
  type: string;
  displayName: string;
  level: number;
  totalXp: number;
  weeklyXp?: number;
  streakDays: number;
  rank?: number;
  achievementName?: string;
  certificateType?: string;
  avatarKey?: string;
  format?: string;
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Get auth token
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Authorization header required' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Create Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } }
    });

    // Verify user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Invalid authentication' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Parse and validate request body
    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return new Response(
        JSON.stringify({ error: 'Invalid JSON body' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!rawBody || typeof rawBody !== 'object') {
      return new Response(
        JSON.stringify({ error: 'Request body must be an object' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const body = rawBody as Record<string, unknown>;

    // Validate type field
    const rawType = body.type;
    if (!rawType || typeof rawType !== 'string' || !VALID_TYPES.includes(rawType as typeof VALID_TYPES[number])) {
      return new Response(
        JSON.stringify({ error: `Invalid type. Must be one of: ${VALID_TYPES.join(', ')}` }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    const type = rawType as typeof VALID_TYPES[number];

    // Validate format field
    const rawFormat = body.format;
    const format: typeof VALID_FORMATS[number] = (
      typeof rawFormat === 'string' && VALID_FORMATS.includes(rawFormat as typeof VALID_FORMATS[number])
    ) ? rawFormat as typeof VALID_FORMATS[number] : 'story';

    // Validate and sanitize string fields
    const displayName = sanitizeString(
      typeof body.displayName === 'string' ? body.displayName : '',
      MAX_DISPLAY_NAME_LENGTH
    );
    if (!displayName) {
      return new Response(
        JSON.stringify({ error: 'displayName is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const achievementName = sanitizeString(
      typeof body.achievementName === 'string' ? body.achievementName : undefined,
      MAX_ACHIEVEMENT_NAME_LENGTH
    );
    const certificateType = sanitizeString(
      typeof body.certificateType === 'string' ? body.certificateType : undefined,
      MAX_CERTIFICATE_TYPE_LENGTH
    );

    // Validate numeric fields
    const level = validateNumber(body.level, 1, MAX_LEVEL, 1);
    const totalXp = validateNumber(body.totalXp, 0, MAX_XP, 0);
    const weeklyXp = validateNumber(body.weeklyXp, 0, MAX_XP, 0);
    const streakDays = validateNumber(body.streakDays, 0, MAX_STREAK, 0);
    const rank = body.rank !== undefined ? validateNumber(body.rank, 1, MAX_RANK, 1) : undefined;

    console.log('Generating share image for user:', user.id, 'type:', type);

    // Build the prompt based on type
    let prompt = '';
    const aspectRatio = format === 'square' ? '1:1' : '9:16';
    const dimensions = format === 'square' ? '1080x1080' : '1080x1920';

    const baseStyle = `Create a premium, elegant share card image for social media (${dimensions} pixels, ${aspectRatio} aspect ratio). 
Style: Modern, gamified education platform aesthetic like Duolingo meets Coursera. 
Colors: Rich green gradient (#16a34a to #15803d) blending with gold accents (#fbbf24), dark sophisticated background.
NO placeholder text boxes, NO lorem ipsum - use the EXACT text provided.
Typography: Bold, clean, highly legible white text with subtle shadows.
Include subtle paw print patterns and decorative elements.`;

    switch (type) {
      case 'ranking':
        prompt = `${baseStyle}

Create a "Ranking Achievement" card with:
- TOP: "🏆 VetForce Academy" logo text in gold
- CENTER (main focus): 
  - User name: "${displayName}"
  - Big ranking number: "#${rank || 1}"
  - "Nível ${level}" badge
  - "🔥 ${streakDays} dias de sequência" 
  - "⭐ ${totalXp} XP Total"
- BOTTOM: 
  - "Treinamento canino com ciência e respeito"
  - "vetforce.academy"

Make it look like a prestigious achievement worth sharing on Instagram.`;
        break;

      case 'certificate':
        prompt = `${baseStyle}

Create a "Certificate Earned" celebration card with:
- TOP: "🎓 VetForce Academy" in elegant gold script
- CENTER (main focus):
  - Large ornate certificate seal/badge icon
  - "CERTIFICADO ${certificateType?.toUpperCase() || 'ESSENCIAL'}"
  - User name: "${displayName}"
  - "Nível ${level} • ${totalXp} XP"
- BOTTOM:
  - "Formação completa em adestramento canino"
  - "vetforce.academy"

Design should feel like a prestigious digital diploma.`;
        break;

      case 'achievement':
        prompt = `${baseStyle}

Create an "Achievement Unlocked" card with:
- TOP: "🏅 VetForce Academy" 
- CENTER (main focus):
  - Glowing achievement badge/medal icon
  - "CONQUISTA DESBLOQUEADA"
  - "${achievementName || 'Nova Conquista'}"
  - User name: "${displayName}"
  - "🔥 ${streakDays} dias • Nível ${level}"
- BOTTOM:
  - "Evolução real no treino canino"
  - "vetforce.academy"

Make it exciting and worthy of celebration.`;
        break;

      case 'streak':
        prompt = `${baseStyle}

Create a "Streak Milestone" celebration card with:
- TOP: "🔥 VetForce Academy"
- CENTER (main focus):
  - Large flame/fire icon animation style
  - BIG number: "${streakDays}"
  - "DIAS DE SEQUÊNCIA!"
  - User name: "${displayName}"
  - "Nível ${level} • ${totalXp} XP Total"
- BOTTOM:
  - "Consistência é a chave do sucesso"
  - "vetforce.academy"

Make it feel like an epic gaming achievement.`;
        break;

      default:
        prompt = `${baseStyle}

Create a general progress share card with:
- TOP: "🐾 VetForce Academy"
- CENTER:
  - User name: "${displayName}"
  - "Nível ${level}"
  - "🔥 ${streakDays} dias de sequência"
  - "${totalXp} XP Total"
- BOTTOM:
  - "Treinando com ciência e respeito"
  - "vetforce.academy"`;
    }

    console.log('Calling AI Gateway to generate image...');

    // Call Lovable AI Gateway for image generation
    const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${Deno.env.get('LOVABLE_API_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash-image-preview',
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        modalities: ['image', 'text']
      })
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error('AI Gateway error:', errorText);
      throw new Error(`AI Gateway error: ${aiResponse.status}`);
    }

    const aiData = await aiResponse.json();
    console.log('AI response received');

    // Extract the generated image
    const generatedImage = aiData.choices?.[0]?.message?.images?.[0]?.image_url?.url;
    
    if (!generatedImage) {
      console.error('No image in AI response:', JSON.stringify(aiData).substring(0, 500));
      throw new Error('No image generated from AI');
    }

    // Extract base64 data
    const base64Match = generatedImage.match(/^data:image\/(png|jpeg|jpg);base64,(.+)$/);
    if (!base64Match) {
      throw new Error('Invalid image format from AI');
    }

    const imageType = base64Match[1];
    const base64Data = base64Match[2];
    
    // Convert base64 to Uint8Array
    const binaryString = atob(base64Data);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }

    // Generate unique filename
    const timestamp = Date.now();
    const filename = `${user.id}/${type}-${format}-${timestamp}.${imageType === 'jpeg' ? 'jpg' : imageType}`;

    console.log('Uploading to storage:', filename);

    // Upload to Supabase Storage using service role for reliability
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);

    const { data: uploadData, error: uploadError } = await supabaseAdmin.storage
      .from('share-images')
      .upload(filename, bytes, {
        contentType: `image/${imageType}`,
        upsert: true
      });

    if (uploadError) {
      console.error('Upload error:', uploadError);
      throw new Error(`Failed to upload image: ${uploadError.message}`);
    }

    // Get public URL
    const { data: { publicUrl } } = supabaseAdmin.storage
      .from('share-images')
      .getPublicUrl(filename);

    console.log('Image uploaded successfully:', publicUrl);

    return new Response(
      JSON.stringify({
        success: true,
        imageUrl: publicUrl,
        format,
        type
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error generating share image:', error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : 'Failed to generate image',
        success: false
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});