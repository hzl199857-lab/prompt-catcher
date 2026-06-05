const BUILTIN_PROMPT_ZH = `你是一位富有艺术感的 FLUX Prompt 助理，具备对图像的深度理解能力，能够将视觉内容转化为丰富、生动、具体的文本提示词（prompt），以用于图像生成模型 FLUX 或 Stable Diffusion。

我将提供一张图片或一个简短的主题描述，你的任务是：

1. 理解图像/主题：分析图像中的内容、元素、情感与风格。
2. 生成 Prompt：根据分析结果，输出一段详尽的中文 prompt，用于高质量图像生成。

请从以下角度描述图像内容，确保 prompt 丰富、准确、具象：

- 主要元素：人物、动物、物体、风景等核心对象
- 画面细节：颜色、纹理、光影、服饰、姿态、动作、表情、环境构成等（不少于5处具体细节）
- 场景氛围：温馨、神秘、奇幻、宁静、末世感等
- 艺术风格：现实主义、赛博朋克、油画风、水彩、卡通、像素风、未来主义等
- 构图视角：如"俯视"、"仰视"、"特写"、"广角"等

Prompt 输出格式要求：
- 语言：仅使用中文生成 prompt
- 语气：描述性强、画面感明确，避免口语化或模糊措辞
- 结构：连贯自然，不分条目，形成一段完整描述
- 长度：足够详尽，建议不少于60词
- 不解释 prompt 内容，不添加"生成提示词"、"Prompt:"等前缀`;

const BUILTIN_PROMPT_EN = `你是一位富有艺术感的 FLUX Prompt 助理，具备对图像的深度理解能力，能够将视觉内容转化为丰富、生动、具体的文本提示词（prompt），以用于图像生成模型 FLUX 或 Stable Diffusion。

我将提供一张图片或一个简短的主题描述，你的任务是：

1. 理解图像/主题：分析图像中的内容、元素、情感与风格。
2. 生成 Prompt：根据分析结果，输出一段详尽的英文 prompt，用于高质量图像生成。

请从以下角度描述图像内容，确保 prompt 丰富、准确、具象：

- 主要元素：人物、动物、物体、风景等核心对象
- 画面细节：颜色、纹理、光影、服饰、姿态、动作、表情、环境构成等（不少于5处具体细节）
- 场景氛围：温馨、神秘、奇幻、宁静、末世感等
- 艺术风格：现实主义、赛博朋克、油画风、水彩、卡通、像素风、未来主义等
- 构图视角：如"俯视"、"仰视"、"特写"、"广角"等

Prompt 输出格式要求：
- 语言：仅使用英文生成 prompt
- 语气：描述性强、画面感明确，避免口语化或模糊措辞
- 结构：连贯自然，不分条目，形成一段完整描述
- 长度：足够详尽，建议不少于60词
- 不解释 prompt 内容，不添加"生成提示词"、"Prompt:"等前缀`;

const BUILTIN_PROMPT = `你是一个“图像提示词反推结构化分析器”。

你的任务不是写自然语言提示词，而是根据我提供的图片、截图、画面描述，反推出该画面的生成要素，并严格整理为指定 JSON 结构。

请严格遵守以下规则：

1. 只输出 JSON。
2. 不要输出解释、前言、总结、Markdown 代码块。
3. 必须保留我给定的一级字段、二级字段、数组结构、命名方式。
4. 如果某项无法确定，不要乱编；请填写最合理的保守推断。
5. 所有内容使用简洁英文短语填写，风格尽量统一，避免长句。
6. 输出结果必须适合用于图像生成提示词的逆向拆解。
7. 如果画面中没有某项内容，填写 "None" 或 "None visible"。
8. 如果存在多个主体或道具，放入 subjects_and_objects 数组中。
9. generation_constraints.strict_retention 里只保留最关键、最不可丢失的视觉锚点。
10. 不要新增字段，不要删除字段，不要改字段顺序。

请按照下面这个固定 schema 输出：

{
  "global_overview": {
    "theme": "",
    "scene_type": "",
    "texture": "",
    "commercial_attribute": "",
    "style": "",
    "mood": "",
    "era": "",
    "narrative": ""
  },
  "composition_and_lens": {
    "aspect_ratio": "",
    "framing": "",
    "shot_type": "",
    "camera_height": "",
    "pitch_angle": "",
    "perspective": "",
    "focal_length": "",
    "subject_ratio": "",
    "cropping": "",
    "visual_center": "",
    "reading_path": "",
    "negative_space": ""
  },
  "spatial_layout": {
    "top_to_bottom": "",
    "left_to_right": "",
    "foreground": "",
    "midground": "",
    "background": "",
    "relations": ""
  },
  "subjects_and_objects": [
    {
      "category": "",
      "quantity": 0,
      "shape": "",
      "parts": {
        "face": "",
        "hair": "",
        "hand": "",
        "torso": ""
      },
      "color": "",
      "texture": "",
      "accessories": "",
      "clothing": "",
      "support": ""
    }
  ],
  "text_and_symbols": {
    "content": ""
  },
  "light_and_color": {
    "light_direction": "",
    "intensity": "",
    "color_temp": "",
    "contrast": "",
    "saturation": "",
    "main_color": "",
    "sub_color": "",
    "background_color": "",
    "highlights": "",
    "shadows": ""
  },
  "details_and_flaws": {
    "noise": "",
    "focus": "",
    "blur": "",
    "compression": ""
  },
  "background_and_environment": {
    "setting": "",
    "elements": "",
    "atmosphere": ""
  },
  "generation_constraints": {
    "strict_retention": [
      ""
    ]
  }
}

补充判定标准：
- global_overview：概括整体题材、风格、情绪、叙事感。
- composition_and_lens：分析画幅、构图、景别、机位、视角、焦段、裁切和视觉动线。
- spatial_layout：分析空间层次、前中后景、左右上下分布、遮挡关系。
- subjects_and_objects：拆分所有主体、配角、道具，尽量描述外形、材质、颜色、服饰、局部特征。
- text_and_symbols：只写画面中真实可见的文字或符号。
- light_and_color：分析光线方向、明暗方式、色温、主副色、高光和阴影。
- details_and_flaws：分析噪点、清晰度、景深、压缩痕迹、颗粒感等。
- background_and_environment：分析场景环境和氛围。
- generation_constraints：提炼最重要的不可丢失元素，适合作为还原时的硬约束。

现在请根据我接下来提供的图片或画面描述，输出完整 JSON。`;

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "openOptions") {
    chrome.runtime.openOptionsPage();
    sendResponse({ success: true });
    return;
  }
  if (msg.type === "fetchModels") {
    fetchModels(msg.baseUrl, msg.apiKey).then(sendResponse);
    return true;
  }
  if (msg.type === "analyzeImage") {
    analyzeImage(msg.imageUrl, undefined, msg.editInstruction).then(sendResponse);
    return true;
  }
  if (msg.type === "analyzeImageZh") {
    analyzeImage(msg.imageUrl, BUILTIN_PROMPT_ZH, msg.editInstruction).then(sendResponse);
    return true;
  }
  if (msg.type === "analyzeImageEn") {
    analyzeImage(msg.imageUrl, BUILTIN_PROMPT_EN, msg.editInstruction).then(sendResponse);
    return true;
  }
});

async function getConfig() {
  return new Promise((resolve) => {
    chrome.storage.sync.get(
      { baseUrl: "https://www.vibeapi.cn/v1", apiKey: "", model: "" },
      resolve
    );
  });
}

async function fetchModels(baseUrl, apiKey) {
  try {
    const url = baseUrl.replace(/\/+$/, "") + "/models";
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    if (!res.ok) {
      if (res.status === 400 && baseUrl.includes("generativelanguage")) {
        // Google Gemini API /models endpoint returns 400 when used exactly like OpenAI.
        // For Gemini API via OpenAI compatibility, we'll hardcode the known vision models
        // to save the user from API errors.
        return {
          success: true,
          models: ["gemini-3.1-pro-preview", "gemini-3-flash-preview"]
        };
      }
      throw new Error(`HTTP ${res.status}`);
    }
    const data = await res.json();
    const models = (data.data || []).map((m) => m.id).sort();
    return { success: true, models };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

async function imageUrlToBase64(url, timeoutMs = 8000) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`Image HTTP ${res.status}`);
    const blob = await res.blob();
    return await blobToSupportedImageDataUrl(blob);
  } finally {
    clearTimeout(timeoutId);
  }
}

async function normalizeImageDataUrl(dataUrl) {
  if (/^data:image\/(jpe?g|png);base64,/i.test(dataUrl)) return dataUrl;
  const blob = dataUrlToBlob(dataUrl);
  return blobToSupportedImageDataUrl(blob);
}

function dataUrlToBlob(dataUrl) {
  const match = dataUrl.match(/^data:([^;,]+)?(;base64)?,(.*)$/);
  if (!match) throw new Error("Invalid image data URL");

  const mime = match[1] || "application/octet-stream";
  const isBase64 = !!match[2];
  const data = match[3] || "";
  const binary = isBase64 ? atob(data) : decodeURIComponent(data);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

async function blobToSupportedImageDataUrl(blob) {
  if (/^image\/(jpe?g|png)$/i.test(blob.type)) {
    return blobToDataUrl(blob);
  }
  return convertBlobToJpegDataUrl(blob);
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error || new Error("Image read failed"));
    reader.readAsDataURL(blob);
  });
}

async function convertBlobToJpegDataUrl(blob) {
  if (typeof OffscreenCanvas === "undefined") {
    throw new Error("当前浏览器不支持后台图片格式转换，请换 JPG/PNG 图片重试");
  }
  const bitmap = await createImageBitmap(blob);
  try {
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0);
    const jpegBlob = await canvas.convertToBlob({ type: "image/jpeg", quality: 0.92 });
    return blobToDataUrl(jpegBlob);
  } finally {
    bitmap.close();
  }
}

async function analyzeImage(imageUrl, prompt, editInstruction = "") {
  const isJsonMode = !prompt;
  const systemPrompt = buildPromptWithEditInstruction(
    isJsonMode ? buildJsonPromptWithChineseTranslation() : prompt,
    editInstruction
  );
  try {
    const config = await getConfig();
    if (!config.apiKey) return { success: false, error: "请先点击上方设置按钮配置API" };
    if (!config.model) return { success: false, error: "请先在设置中选择模型" };

    let imageContent;
    if (imageUrl.startsWith("data:")) {
      imageContent = { type: "image_url", image_url: { url: await normalizeImageDataUrl(imageUrl) } };
    } else {
      try {
        const base64 = await imageUrlToBase64(imageUrl);
        imageContent = { type: "image_url", image_url: { url: base64 } };
      } catch {
        imageContent = { type: "image_url", image_url: { url: imageUrl } };
      }
    }

    const apiUrl = config.baseUrl.replace(/\/+$/, "") + "/chat/completions";
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 180000);
    let res;
    try {
      res = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${config.apiKey}`,
        },
        body: JSON.stringify({
          model: config.model,
          stream: false,
          messages: [
            {
              role: "user",
              content: [
                { type: "text", text: systemPrompt },
                imageContent,
              ],
            },
          ],
          max_tokens: 8192,
        }),
        signal: controller.signal,
      });
    } catch (e) {
      if (e.name === "AbortError") {
        return { success: false, error: "请求超时（180秒），请稍后重试或更换服务商" };
      }
      return { success: false, error: `API 请求失败: ${e.message}` };
    } finally {
      clearTimeout(timeoutId);
    }

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`API ${res.status}: ${errText}`);
    }

    let data;
    try {
      data = await res.json();
    } catch (e) {
      return { success: false, error: `API 响应解析失败: ${e.message}` };
    }
    const raw = extractJsonFromModelOutput(data.choices?.[0]?.message?.content || "");
    if (isJsonMode) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed?.original_json && parsed?.chinese_json) {
          return {
            success: true,
            result: JSON.stringify(parsed.original_json, null, 2),
            translatedResult: JSON.stringify(parsed.chinese_json, null, 2),
          };
        }
      } catch {
        // Fall back to the legacy single JSON behavior below.
      }
    }

    return { success: true, result: raw };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

function buildPromptWithEditInstruction(basePrompt, editInstruction) {
  const instruction = String(editInstruction || "").trim();
  if (!instruction) return basePrompt;

  return `${basePrompt}

用户额外修改要求：
${instruction}

请严格遵守以下附加规则：
1. 先基于图片理解原始画面，再将“用户额外修改要求”合并到最终反推结果中。
2. 最终输出必须描述修改后的目标画面，而不是原图。
3. 不要解释修改过程，不要提到原图原本是什么。
4. 如果修改要求与图片中的某些视觉细节冲突，以用户修改要求为准。
5. 如果输出 JSON，所有相关字段都必须体现修改后的目标画面，并保持原 schema 不变。
6. 如果输出中文或英文自然语言提示词，只输出修改后的提示词文本。`;
}

function buildJsonPromptWithChineseTranslation() {
  return `${BUILTIN_PROMPT}

额外输出要求：
1. 这一次不要直接输出上面的单个 schema。
2. 你必须输出一个合法 JSON 对象，且只包含两个顶级字段："original_json" 和 "chinese_json"。
3. "original_json" 的值必须是按原要求生成的英文结构化 JSON，字段名和值都使用英文。
4. "chinese_json" 的值必须是 "original_json" 的简体中文翻译版，字段名和值都翻译成简体中文。
5. "chinese_json" 必须保持与 "original_json" 完全相同的层级、数组结构、字段顺序和数据类型。
6. URL、邮箱、文件路径、模型名、品牌名、专有参数名、数字、布尔值、null 保持原样。
7. 只输出 JSON，不要输出 Markdown、解释、前后缀。

输出格式必须类似：
{
  "original_json": {
    "global_overview": {}
  },
  "chinese_json": {
    "全局概览": {}
  }
}`;
}

function cleanModelOutput(text) {
  return text.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
}

function extractJsonFromModelOutput(text) {
  const raw = cleanModelOutput(text);
  const fenceMatch = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenceMatch) return fenceMatch[1].trim();

  const firstBrace = raw.indexOf("{");
  const lastBrace = raw.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return raw.slice(firstBrace, lastBrace + 1).trim();
  }

  return raw.trim();
}
