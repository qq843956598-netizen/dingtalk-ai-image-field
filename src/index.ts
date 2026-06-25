import {
  FieldType,
  fieldDecoratorKit,
  FormItemComponent,
  FieldExecuteCode,
} from "dingtalk-docs-cool-app";
const { t } = fieldDecoratorKit;

// 通过addDomainList添加请求接口的域名
fieldDecoratorKit.setDomainList(["grsai.dakka.com.cn"]);

fieldDecoratorKit.setDecorator({
  name: "AI 生图",
  // 定义字段的i18n语言资源
  i18nMap: {
    "zh-CN": {
      promptLabel: "图片描述",
      promptPlaceholder: "描述你想生成的画面，例如：一只在草地上奔跑的柴犬，写实风格",
      apiBaseLabel: "服务地址",
      apiBasePlaceholder: "请输入 API 地址，如 https://grsai.dakka.com.cn",
      modelLabel: "模型",
      ratioLabel: "图片比例",
      square: "1:1 方形",
      landscape: "16:9 横版",
      portrait: "9:16 竖版",
      qualityLabel: "图片质量",
      qualityAuto: "自动",
      qualityLow: "低",
      qualityMedium: "中",
      qualityHigh: "高",
      refFieldLabel: "参考图片",
      refLabel: "参考图片 URL（可选）",
      refPlaceholder: "每行一个图片 URL 或 base64 数据",
      apiKeyLabel: "API Key",
      apiKeyPlaceholder: "填写生图 API 的 Bearer Token（sk-xxx）",
      errApiBase: "API 地址格式不正确，需以 http:// 或 https:// 开头",
      errApiKey: "API Key 未填写，请在配置中填写",
      errRequest: "请求失败，请检查 API Key 和 API 地址",
      errFailed: "生图任务失败",
    },
    "en-US": {},
    "ja-JP": {},
  },
  // 定义字段的入参
  formItems: [
    {
      key: "prompt",
      label: t("promptLabel"),
      component: FormItemComponent.Textarea,
      props: {
        placeholder: t("promptPlaceholder"),
      },
      validator: {
        required: true,
      },
    },
    {
      key: "apiBase",
      label: t("apiBaseLabel"),
      component: FormItemComponent.Textarea,
      props: {
        placeholder: t("apiBasePlaceholder"),
      },
      validator: {
        required: true,
      },
    },
    {
      key: "model",
      label: t("modelLabel"),
      component: FormItemComponent.SingleSelect,
      props: {
        defaultValue: "gpt-image-2",
        options: [
          { key: "gpt-image-2", title: "gpt-image-2" },
          { key: "gpt-image-2-vip", title: "gpt-image-2-vip" },
        ],
      },
      validator: {
        required: true,
      },
    },
    {
      key: "aspectRatio",
      label: t("ratioLabel"),
      component: FormItemComponent.SingleSelect,
      props: {
        defaultValue: "1024x1024",
        options: [
          { key: "1024x1024", title: t("square") },
          { key: "1792x1024", title: t("landscape") },
          { key: "1024x1792", title: t("portrait") },
        ],
      },
      validator: {
        required: true,
      },
    },
    {
      key: "quality",
      label: t("qualityLabel"),
      component: FormItemComponent.SingleSelect,
      props: {
        defaultValue: "auto",
        options: [
          { key: "auto", title: t("qualityAuto") },
          { key: "low", title: t("qualityLow") },
          { key: "medium", title: t("qualityMedium") },
          { key: "high", title: t("qualityHigh") },
        ],
      },
      validator: {
        required: true,
      },
    },
    {
      key: "apiKey",
      label: t("apiKeyLabel"),
      component: FormItemComponent.Textarea,
      props: {
        placeholder: t("apiKeyPlaceholder"),
      },
      validator: {
        required: true,
      },
    },
    {
      key: "refField",
      label: t("refFieldLabel"),
      component: FormItemComponent.FieldSelect,
      props: {
        mode: "single",
        supportTypes: [FieldType.Attachment],
      },
      validator: {},
    },
    {
      key: "refUrls",
      label: t("refLabel"),
      component: FormItemComponent.Textarea,
      props: {
        placeholder: t("refPlaceholder"),
      },
      validator: {},
    },
  ],
  // 定义字段的返回结果类型
  resultType: {
    type: FieldType.Attachment,
  },
  // 错误文案映射
  errorMessages: {
    errApiBase: t("errApiBase"),
    errApiKey: t("errApiKey"),
    errRequest: t("errRequest"),
    errFailed: t("errFailed"),
  },
  // formItemParams 为运行时传入的字段参数
  execute: async (
    context,
    formData: {
      prompt?: string;
      apiBase?: string;
      apiKey?: string;
      model?: string;
      aspectRatio?: string;
      quality?: string;
      refField?: Array<{ name: string; type: string; size: number; tmp_url: string }>;
      refUrls?: string;
    },
  ) => {
    const { prompt, apiBase, apiKey, model, aspectRatio, quality, refField, refUrls } = formData;

    // 字段初始化时 formData 可能为空，安全降级
    // 注意：必须返回 ConfigError 而非 Success+空data，否则表格中完全无感知
    // ── 参数校验：ConfigError 不使用 errorMessage（文档明确：errorMessage 仅 Error 时生效）──
    if (!apiBase) {
      return { code: FieldExecuteCode.ConfigError, msg: "please set apiBase (服务地址)" };
    }
    if (!model) {
      return { code: FieldExecuteCode.ConfigError, msg: "please set model" };
    }
    if (!apiKey || !apiKey.trim()) {
      return { code: FieldExecuteCode.ConfigError, msg: "please set apiKey (API Key)" };
    }

    // Textarea 可能会带回车换行，统一 trim 后再处理
    const base = (apiBase || "").trim().replace(/\/+$/, "");
    if (!base.startsWith("http://") && !base.startsWith("https://")) {
      return { code: FieldExecuteCode.ConfigError, msg: "apiBase must start with http:// or https://" };
    }

    // 合并引用字段的附件 URL 和手动输入的 URL
    var attachmentUrls: string[] = [];
    if (refField && Array.isArray(refField)) {
      for (var ri = 0; ri < refField.length; ri++) {
        var att = refField[ri];
        if (att && att.tmp_url) {
          attachmentUrls.push(att.tmp_url);
        }
      }
    }
    var manualUrls: string[] = refUrls
      ? refUrls.split("\n").map(function (s) { return s.trim(); }).filter(Boolean)
      : [];
    var allUrls = attachmentUrls.concat(manualUrls);
    var urls: string[] | undefined = allUrls.length > 0 ? allUrls : undefined;

    // ---- step 1: context.fetch ----
    var reqHeaders: Record<string, string> = { "Content-Type": "application/json" };
    if (apiKey && apiKey.trim()) {
      reqHeaders["Authorization"] = "Bearer " + apiKey.trim();
    }

    var resp;
    try {
      resp = await context.fetch(
        base + "/v1/draw/completions",
        {
          method: "POST",
          headers: reqHeaders,
          body: JSON.stringify({
            model: model,
            prompt: prompt ? prompt.trim() : "",
            aspectRatio: aspectRatio || "1024x1024",
            quality: quality || "auto",
            urls: urls,
            shutProgress: true,
          }),
        },
      );
    } catch (e) {
      return {
        code: FieldExecuteCode.Error,
        errorMessage: "errRequest",
        msg: "fetch-exception: " + (e && e.message ? e.message : String(e)),
      };
    }

    // ---- step 2: 检查响应状态 ----
    if (!resp || !resp.ok) {
      var detail = "";
      try {
        if (resp && typeof resp.text === "function") {
          detail = (await resp.text()) || "";
        }
      } catch (_) { /* ignore */ }
      return {
        code: FieldExecuteCode.Error,
        errorMessage: "errRequest",
        msg: "http-" + (resp ? resp.status : "no-resp") + ": " + (detail ? detail.substring(0, 300) : ""),
      };
    }

    // ---- step 3: 读取响应体 ----
    var rawText;
    try {
      rawText = await resp.text();
    } catch (e) {
      return {
        code: FieldExecuteCode.Error,
        errorMessage: "errRequest",
        msg: "read-body-exception: " + (e && e.message ? e.message : String(e)),
      };
    }

    // ---- step 4: 解析 SSE / JSON ----
    var result = null;
    var lines = rawText.split("\n");
    for (var i = lines.length - 1; i >= 0; i--) {
      var trimmed = lines[i].trim();
      if (!trimmed) continue;
      var jsonStr = trimmed.indexOf("data: ") === 0 ? trimmed.slice(6) : trimmed;
      try { result = JSON.parse(jsonStr); break; } catch (_) { /* skip */ }
    }

    if (!result) {
      return {
        code: FieldExecuteCode.Error,
        errorMessage: "errFailed",
        msg: "parse-fail: " + rawText.substring(0, 500),
      };
    }

    // ---- step 5: 检查任务状态 ----
    if (result.status === "failed") {
      return {
        code: FieldExecuteCode.Error,
        errorMessage: "errFailed",
        msg: "task-failed: " + (result.failure_reason || "unknown") + " | " + (result.error || ""),
      };
    }

    // ---- step 6: 提取图片 URL ----
    var imageUrl = result.results && result.results[0] ? result.results[0].url : undefined;
    if (!imageUrl) {
      return {
        code: FieldExecuteCode.Error,
        errorMessage: "errFailed",
        msg: "no-url: " + JSON.stringify(result).substring(0, 500),
      };
    }

    return {
      code: FieldExecuteCode.Success,
      data: [{ fileName: "ai-image-" + Date.now() + ".png", type: "image", url: imageUrl }],
    };
  },
});

export default fieldDecoratorKit;
