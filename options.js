const $ = (s) => document.querySelector(s);

const providerEl = $("#provider");
const baseUrlEl = $("#baseUrl");
const apiKeyEl = $("#apiKey");
const modelInputEl = $("#modelInput");
const fetchBtn = $("#fetchModels");
const saveBtn = $("#save");
const toggleKeyBtn = $("#toggleKey");
const statusEl = $("#status");

const pickerEl = $("#modelPicker");
const searchEl = $("#modelSearch");
const listEl = $("#modelList");

let allModels = [];

const providerUrls = new Set(
  [...providerEl.options].map((o) => o.value).filter((v) => v !== "custom")
);

providerEl.addEventListener("change", () => {
  const val = providerEl.value;
  if (val !== "custom") {
    baseUrlEl.value = val;
    baseUrlEl.readOnly = true;
  } else {
    baseUrlEl.value = "";
    baseUrlEl.readOnly = false;
    baseUrlEl.focus();
  }
});

baseUrlEl.addEventListener("input", () => syncProviderFromUrl());

function syncProviderFromUrl() {
  const url = baseUrlEl.value.trim();
  if (providerUrls.has(url)) {
    providerEl.value = url;
    baseUrlEl.readOnly = true;
  } else {
    providerEl.value = "custom";
    baseUrlEl.readOnly = false;
  }
}

function renderModels(filter = "") {
  const keyword = filter.toLowerCase();
  const filtered = keyword
    ? allModels.filter((model) => model.toLowerCase().includes(keyword))
    : allModels;

  if (filtered.length === 0) {
    listEl.innerHTML = `<div class="model-empty">${allModels.length ? "无匹配模型" : "没有可选模型，可直接手动输入"}</div>`;
    return;
  }

  const selectedModel = modelInputEl.value.trim();
  listEl.innerHTML = filtered
    .map(
      (model) =>
        `<div class="model-item${model === selectedModel ? " selected" : ""}" data-value="${escapeHtml(model)}">${escapeHtml(model)}</div>`
    )
    .join("");
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);
}

modelInputEl.addEventListener("focus", () => {
  if (allModels.length === 0) return;
  pickerEl.classList.add("open");
  searchEl.value = "";
  renderModels();
});

modelInputEl.addEventListener("input", () => {
  if (pickerEl.classList.contains("open")) {
    renderModels(modelInputEl.value);
  }
});

searchEl.addEventListener("input", () => {
  renderModels(searchEl.value);
});

listEl.addEventListener("click", (e) => {
  const item = e.target.closest(".model-item");
  if (!item) return;
  modelInputEl.value = item.dataset.value;
  pickerEl.classList.remove("open");
});

document.addEventListener("click", (e) => {
  if (!pickerEl.contains(e.target)) {
    pickerEl.classList.remove("open");
  }
});

chrome.storage.sync.get(
  { baseUrl: "https://www.vibeapi.cn/v1", apiKey: "", model: "" },
  (cfg) => {
    baseUrlEl.value = cfg.baseUrl;
    apiKeyEl.value = cfg.apiKey;
    modelInputEl.value = cfg.model;
    syncProviderFromUrl();
    if (cfg.model) allModels = [cfg.model];
  }
);

toggleKeyBtn.addEventListener("click", () => {
  apiKeyEl.type = apiKeyEl.type === "password" ? "text" : "password";
});

fetchBtn.addEventListener("click", () => {
  const baseUrl = baseUrlEl.value.trim();
  const apiKey = apiKeyEl.value.trim();
  if (!baseUrl || !apiKey) {
    showStatus("请先填写 Base URL 和 API Key", "error");
    return;
  }

  fetchBtn.disabled = true;
  fetchBtn.textContent = "获取中...";
  chrome.runtime.sendMessage(
    { type: "fetchModels", baseUrl, apiKey },
    (res) => {
      fetchBtn.disabled = false;
      fetchBtn.textContent = "获取";

      if (res?.success) {
        allModels = res.models;
        if (!modelInputEl.value.trim() && allModels.length > 0) {
          modelInputEl.value = allModels[0];
        }
        pickerEl.classList.add("open");
        searchEl.value = "";
        renderModels();
        showStatus(`获取到 ${res.models.length} 个模型，也可以手动输入`, "success");
      } else {
        showStatus(`获取失败: ${res?.error || "未知错误"}，可以手动输入模型名`, "error");
      }
    }
  );
});

saveBtn.addEventListener("click", () => {
  const cfg = {
    baseUrl: baseUrlEl.value.trim(),
    apiKey: apiKeyEl.value.trim(),
    model: modelInputEl.value.trim(),
  };
  if (!cfg.baseUrl || !cfg.apiKey || !cfg.model) {
    showStatus("请填写所有必填项", "error");
    return;
  }
  chrome.storage.sync.set(cfg, () => {
    showStatus("保存成功", "success");
  });
});

function showStatus(msg, type) {
  statusEl.textContent = msg;
  statusEl.className = `status ${type}`;
  setTimeout(() => {
    statusEl.textContent = "";
    statusEl.className = "status";
  }, 3000);
}
