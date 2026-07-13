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
      modelLabel: "模型",
      ratioLabel: "图片比例",
      square: "1:1 方形 1024x1024",
      landscape: "16:9 横版 1672x941",
      portrait: "9:16 竖版 941x1672",
      ratio_4_3: "4:3 1443x1090",
      ratio_3_4: "3:4 1090x1443",
      ratio_3_2: "3:2 1536x1024",
      ratio_2_3: "2:3 1024x1536",
      ratio_5_4: "5:4 1408x1120",
      ratio_4_5: "4:5 1120x1408",
      ratio_21_9: "21:9 1920x832",
      ratio_9_21: "9:21 832x1920",
      ratio_1_2: "1:2 896x1792",
      ratio_2_1: "2:1 1792x896",
      qualityLabel: "图片质量",
      quality1K: "1K",
      quality2K: "2K",
      quality4K: "4K",
      refFieldLabel: "参考图片",
      refLabel: "参考图片 URL（可选）",
      refPlaceholder: "每行一个图片 URL 或 base64 数据",
      apiKeyLabel: "API Key",
      apiKeyPlaceholder: "填写生图 API 的 Bearer Token（sk-xxx）",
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
        enableFieldReference: true,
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
          { key: "1672x941", title: t("landscape") },
          { key: "941x1672", title: t("portrait") },
          { key: "1443x1090", title: t("ratio_4_3") },
          { key: "1090x1443", title: t("ratio_3_4") },
          { key: "1536x1024", title: t("ratio_3_2") },
          { key: "1024x1536", title: t("ratio_2_3") },
          { key: "1408x1120", title: t("ratio_5_4") },
          { key: "1120x1408", title: t("ratio_4_5") },
          { key: "1920x832", title: t("ratio_21_9") },
          { key: "832x1920", title: t("ratio_9_21") },
          { key: "896x1792", title: t("ratio_1_2") },
          { key: "1792x896", title: t("ratio_2_1") },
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
        defaultValue: "1K",
        options: [
          { key: "1K", title: t("quality1K") },
          { key: "2K", title: t("quality2K") },
          { key: "4K", title: t("quality4K") },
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
        mode: "multiple",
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
    errApiKey: t("errApiKey"),
    errRequest: t("errRequest"),
    errFailed: t("errFailed"),
  },
  // formItemParams 为运行时传入的字段参数
  execute: async (
    context: any,
    formData: any,
  ) => {
    // 钉钉运行时传入的结构是 { formData: {...真正的表单值...}, sharedFields: [...] }
    // 兼容扁平结构（直接就是表单值对象）
    var raw: any = formData;
    if (raw && typeof raw === "object" && raw.formData && typeof raw.formData === "object") {
      raw = raw.formData;
    }

    var prompt: string | undefined = raw.prompt;
    var apiKey: string | undefined = raw.apiKey;
    var model: string | undefined = raw.model;
    var aspectRatio: string | undefined = raw.aspectRatio;
    var quality: string | undefined = raw.quality;
    var refField: any = raw.refField;
    var refUrls: string | undefined = raw.refUrls;

    // 服务地址内置于代码中，无需用户配置
    var base = "https://grsai.dakka.com.cn";

    // 字段初始化时 formData 可能为空，安全降级
    // 注意：必须返回 ConfigError 而非 Success+空data，否则表格中完全无感知
    // ── 参数校验：ConfigError 不使用 errorMessage（文档明确：errorMessage 仅 Error 时生效）──
    if (!model) {
      return { code: FieldExecuteCode.ConfigError, msg: "please set model" };
    }
    if (!apiKey || !apiKey.trim()) {
      return { code: FieldExecuteCode.ConfigError, msg: "please set apiKey (API Key)" };
    }

    // 合并引用字段的附件 URL 和手动输入的 URL
    // refField 多选时，结构是 Array<Array<Attachment>>（每个被选字段列是一个数组）
    var attachmentUrls: string[] = [];
    if (refField && Array.isArray(refField)) {
      for (var ri = 0; ri < refField.length; ri++) {
        var fieldCol = refField[ri];
        if (fieldCol && Array.isArray(fieldCol)) {
          for (var ai = 0; ai < fieldCol.length; ai++) {
            var att = fieldCol[ai];
            if (att && att.tmp_url) {
              attachmentUrls.push(att.tmp_url);
            }
          }
        } else if (fieldCol && fieldCol.tmp_url) {
          // 兼容：单选模式下也可能是直接传 attachment 对象
          attachmentUrls.push(fieldCol.tmp_url);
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
