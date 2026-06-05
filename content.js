(() => {
  const MIN_SIZE = 80;
  const REQUEST_TIMEOUT_MS = 195000;
  let activeBtn = null;
  let activeModal = null;
  let activeModalCleanup = null;
  let observer = null;

  function isAlive() {
    try {
      return !!chrome.runtime?.id;
    } catch {
      return false;
    }
  }

  function cleanup() {
    removeBtn();
    removeModal();
    if (observer) {
      observer.disconnect();
      observer = null;
    }
  }

  const MODAL_CSS = `
    * { margin: 0; padding: 0; box-sizing: border-box; font-family: Arial, "Microsoft YaHei", "PingFang SC", sans-serif; }
    .ipr-modal { width: min(390px, calc(100vw - 32px)); max-height: var(--ipr-modal-max-height, 70vh); display: flex; flex-direction: column; background: #fff; border: 4px solid #050505; box-shadow: 8px 8px 0 #050505; overflow: hidden; color: #050505; }
    .ipr-modal-header { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 16px 18px 10px; border-bottom: 3px solid #050505; background: #ffe66d; cursor: move; user-select: none; touch-action: none; }
    .ipr-modal-title { font-size: 18px; font-weight: 900; color: #050505; }
    .ipr-modal-actions { display: flex; align-items: center; gap: 8px; }
    .ipr-settings-btn, .ipr-modal-close { height: 30px; display: flex; align-items: center; justify-content: center; border: 3px solid #050505; background: #fff; box-shadow: 3px 3px 0 #050505; font-weight: 900; color: #050505; cursor: pointer; transition: all 0.12s ease; }
    .ipr-settings-btn { padding: 0 10px; font-size: 13px; }
    .ipr-modal-close { width: 30px; font-size: 20px; line-height: 1; }
    .ipr-settings-btn:hover { background: #a7c7ff; box-shadow: 5px 5px 0 #050505; transform: translate(-2px, -2px); }
    .ipr-modal-close:hover { background: #ff5f64; box-shadow: 5px 5px 0 #050505; transform: translate(-2px, -2px); }
    .ipr-instruction-wrap { padding: 12px 14px; background: #fff; border-bottom: 3px solid #050505; }
    .ipr-instruction-input { width: 100%; min-height: 58px; resize: vertical; padding: 9px 10px; font-size: 13px; line-height: 1.45; color: #050505; background: #fff9cf; border: 3px solid #050505; outline: none; box-shadow: 3px 3px 0 #050505; }
    .ipr-instruction-input:focus { background: #fff; box-shadow: 5px 5px 0 #050505; }
    .ipr-modal-tabs { display: flex; padding: 10px 14px 0; gap: 8px; border-bottom: 3px solid #050505; background: #efefef; }
    .ipr-tab { padding: 8px 14px; font-size: 13px; font-weight: 900; color: #050505; cursor: pointer; border: 3px solid #050505; border-bottom: none; background: #fff; box-shadow: 3px -3px 0 #050505; }
    .ipr-tab:hover { background: #a7c7ff; }
    .ipr-tab-active { background: #ffe66d; transform: translateY(3px); box-shadow: 3px -1px 0 #050505; }
    .ipr-modal-body { flex: 1; overflow-y: auto; padding: 18px 20px; min-height: 134px; background: #fff; }
    .ipr-settings-panel { flex: 1; overflow-y: auto; padding: 16px 18px 18px; background: #fff; border-bottom: 3px solid #050505; }
    .ipr-settings-panel[hidden] { display: none; }
    .ipr-settings-title { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 12px; }
    .ipr-settings-title strong { font-size: 16px; font-weight: 900; }
    .ipr-settings-back { padding: 6px 10px; font-size: 12px; font-weight: 900; color: #050505; background: #fff; border: 2px solid #050505; box-shadow: 3px 3px 0 #050505; cursor: pointer; }
    .ipr-field-label { display: inline-block; padding: 4px 8px; margin: 12px 0 7px; background: #ffe66d; border: 2px solid #050505; font-size: 12px; font-weight: 900; color: #050505; }
    .ipr-required { color: #ff5f64; }
    .ipr-settings-panel input[type="text"], .ipr-settings-panel input[type="password"], .ipr-settings-panel select { width: 100%; min-height: 38px; padding: 8px 10px; font-size: 13px; font-weight: 700; color: #050505; background: #fff; border: 3px solid #050505; border-radius: 0; outline: none; box-shadow: 3px 3px 0 #050505; }
    .ipr-settings-panel select { appearance: none; background-image: linear-gradient(45deg, transparent 50%, #050505 50%), linear-gradient(135deg, #050505 50%, transparent 50%); background-position: calc(100% - 17px) 16px, calc(100% - 12px) 16px; background-size: 5px 5px, 5px 5px; background-repeat: no-repeat; padding-right: 34px; }
    .ipr-settings-panel input:focus, .ipr-settings-panel select:focus { background: #fff9cf; box-shadow: 5px 5px 0 #050505; transform: translate(-2px, -2px); }
    .ipr-settings-panel input[readonly] { background: #dedede; color: #4b5563; cursor: default; }
    .ipr-input-group { display: flex; gap: 9px; align-items: stretch; }
    .ipr-input-group input, .ipr-input-group select, .ipr-model-picker { flex: 1; min-width: 0; }
    .ipr-icon-btn, .ipr-fetch-btn, .ipr-save-settings-btn { flex-shrink: 0; font-size: 13px; font-weight: 900; color: #050505; background: #ffe66d; border: 3px solid #050505; box-shadow: 3px 3px 0 #050505; cursor: pointer; }
    .ipr-icon-btn { width: 42px; display: flex; align-items: center; justify-content: center; background: #a7c7ff; }
    .ipr-fetch-btn { padding: 8px 12px; }
    .ipr-save-settings-btn { width: 100%; margin-top: 14px; padding: 10px; color: #fff; background: #242424; }
    .ipr-icon-btn:hover, .ipr-fetch-btn:hover, .ipr-save-settings-btn:hover, .ipr-settings-back:hover { background: #9ee493; box-shadow: 5px 5px 0 #050505; transform: translate(-2px, -2px); }
    .ipr-save-settings-btn:hover { color: #050505; background: #ffe66d; }
    .ipr-fetch-btn:disabled { background: #cfcfcf; color: #666; cursor: wait; transform: none; box-shadow: 3px 3px 0 #050505; }
    .ipr-eye-icon { width: 17px; height: 17px; fill: none; stroke: #050505; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
    .ipr-settings-status { min-height: 20px; margin-top: 10px; font-size: 12px; font-weight: 900; text-align: center; }
    .ipr-settings-status.success { color: #137a27; }
    .ipr-settings-status.error { color: #c1121f; }
    .ipr-model-picker { position: relative; }
    .ipr-model-picker::after { content: ""; position: absolute; right: 12px; top: 19px; width: 0; height: 0; border-left: 5px solid transparent; border-right: 5px solid transparent; border-top: 6px solid #050505; pointer-events: none; }
    .ipr-model-input { padding-right: 32px !important; }
    .ipr-model-dropdown { display: none; position: absolute; top: calc(100% + 8px); left: 0; right: 0; z-index: 10; background: #fff; border: 3px solid #050505; box-shadow: 5px 5px 0 #050505; overflow: hidden; }
    .ipr-model-picker.open .ipr-model-dropdown { display: block; }
    .ipr-model-search { border: none !important; border-bottom: 3px solid #050505 !important; box-shadow: none !important; background: #ffe66d !important; transform: none !important; }
    .ipr-model-list { max-height: 170px; overflow-y: auto; }
    .ipr-model-item, .ipr-model-empty { padding: 8px 10px; font-size: 12px; font-weight: 800; color: #050505; border-bottom: 2px solid rgba(0,0,0,0.12); }
    .ipr-model-item { cursor: pointer; }
    .ipr-model-item:hover, .ipr-model-item.selected { background: #ffe66d; }
    .ipr-result-json { margin: 0; padding: 12px; font-family: Consolas, "SF Mono", monospace; font-size: 12.5px; line-height: 1.6; color: #050505; white-space: pre-wrap; word-break: break-word; background: #f7f7f7; border: 3px solid #050505; outline: none; min-height: 48px; box-shadow: 4px 4px 0 #050505; }
    .ipr-result-json[contenteditable="true"] { cursor: text; background: #fff9cf; }
    .ipr-result-actions { display: flex; gap: 10px; margin-bottom: 12px; }
    .ipr-edit-btn, .ipr-translate-btn, .ipr-regenerate-btn { display: inline-block; padding: 5px 12px; font-size: 12px; font-weight: 900; color: #050505; background: #a7c7ff; border: 2px solid #050505; box-shadow: 3px 3px 0 #050505; cursor: pointer; }
    .ipr-edit-btn.ipr-saving { background: #9ee493; }
    .ipr-translate-btn { background: #9ee493; }
    .ipr-translate-btn:disabled { cursor: wait; opacity: 0.75; }
    .ipr-regenerate-btn { background: #ffe66d; }
    .ipr-idle { display: flex; align-items: center; justify-content: center; min-height: 120px; padding: 24px 0; }
    .ipr-generate-btn { min-width: 140px; padding: 11px 18px; font-size: 14px; font-weight: 900; color: #050505; background: #ffe66d; border: 3px solid #050505; box-shadow: 5px 5px 0 #050505; cursor: pointer; }
    .ipr-loading { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 40px 0; color: #050505; font-size: 14px; font-weight: 900; }
    .ipr-spinner { width: 30px; height: 30px; border: 4px solid #050505; border-top-color: #ffe66d; border-radius: 50%; animation: ipr-spin 0.7s linear infinite; }
    @keyframes ipr-spin { to { transform: rotate(360deg); } }
    .ipr-error { padding: 18px; text-align: center; color: #050505; background: #ffb3b6; border: 3px solid #050505; box-shadow: 4px 4px 0 #050505; font-size: 14px; font-weight: 900; white-space: pre-wrap; }
    .ipr-modal-footer { padding: 14px 18px 18px; display: flex; justify-content: center; background: #efefef; border-top: 3px solid #050505; }
    .ipr-copy-btn { width: 100%; padding: 11px; font-size: 14px; font-weight: 900; color: #fff; background: #242424; border: 3px solid #050505; box-shadow: 5px 5px 0 #050505; cursor: pointer; }
    .ipr-copy-btn:hover { color: #050505; background: #ffe66d; }
  `;

  function isValidImage(img) {
    if (
      img.naturalWidth < MIN_SIZE ||
      img.naturalHeight < MIN_SIZE ||
      img.offsetWidth < MIN_SIZE ||
      img.offsetHeight < MIN_SIZE ||
      img.dataset.iprBound
    ) {
      return false;
    }
    const parent = img.closest("a, div, figure, li, article") || img.parentElement;
    if (parent && parent.querySelector("video")) return false;
    if (img.closest("video, video-player, [data-video], [data-media-type='video']")) return false;
    return true;
  }

  function getImageSrc(img) {
    return img.currentSrc || img.src;
  }

  function removeBtn() {
    if (activeBtn) {
      activeBtn.remove();
      activeBtn = null;
    }
  }

  function removeModal() {
    if (activeModalCleanup) {
      activeModalCleanup();
      activeModalCleanup = null;
    }
    if (activeModal) {
      activeModal.remove();
      activeModal = null;
    }
  }

  function showButton(img) {
    if (!isAlive()) {
      cleanup();
      return;
    }
    removeBtn();
    const rect = img.getBoundingClientRect();
    const btn = document.createElement("div");
    btn.className = "ipr-btn";
    btn.textContent = "反推提示词";
    btn.style.top = `${rect.top + window.scrollY + 8}px`;
    btn.style.left = `${rect.right + window.scrollX - 8}px`;
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      e.preventDefault();
      openModal(img);
    });
    document.body.appendChild(btn);
    activeBtn = btn;
  }

  function openModal(img) {
    if (!isAlive()) {
      cleanup();
      return;
    }
    removeModal();
    removeBtn();
    const src = getImageSrc(img);

    const host = document.createElement("div");
    host.style.cssText = "position:fixed; z-index:2147483647; pointer-events:auto; visibility:hidden;";
    const shadow = host.attachShadow({ mode: "closed" });

    const style = document.createElement("style");
    style.textContent = MODAL_CSS;
    shadow.appendChild(style);

    const modal = document.createElement("div");
    modal.className = "ipr-modal";
    modal.innerHTML = `
      <div class="ipr-modal-header">
        <span class="ipr-modal-title">抽取提示词</span>
        <div class="ipr-modal-actions">
          <button class="ipr-settings-btn" type="button">设置</button>
          <button class="ipr-modal-close" type="button">&times;</button>
        </div>
      </div>
      <div class="ipr-instruction-wrap">
        <textarea class="ipr-instruction-input" rows="2" placeholder="可选：输入你想修改的画面内容，例如“把人物的衣服改为红色短袖”"></textarea>
      </div>
      <div class="ipr-modal-tabs">
        <div class="ipr-tab ipr-tab-active" data-tab="json">JSON</div>
        <div class="ipr-tab" data-tab="zh">中文</div>
        <div class="ipr-tab" data-tab="en">英文</div>
      </div>
      <div class="ipr-modal-body"></div>
      <div class="ipr-settings-panel" hidden>
        <div class="ipr-settings-title">
          <strong>API 设置</strong>
          <button class="ipr-settings-back" type="button">返回</button>
        </div>
        <label class="ipr-field-label">API 服务商</label>
        <select class="ipr-provider">
          <option value="custom">自定义</option>
          <option value="https://www.vibeapi.cn/v1">VibeAPI</option>
          <option value="https://ai.comfly.chat/v1">comfly</option>
          <option value="https://ai.t8star.org/v1">贪玩的AI工坊</option>
          <option value="https://api.openai.com/v1">OpenAI</option>
          <option value="https://api.deepseek.com/v1">DeepSeek</option>
          <option value="https://api.siliconflow.cn/v1">硅基流动 (SiliconFlow)</option>
          <option value="https://api.moonshot.cn/v1">月之暗面 (Kimi)</option>
          <option value="https://open.bigmodel.cn/api/paas/v4">智谱AI (GLM)</option>
          <option value="https://api.lingyiwanwu.com/v1">零一万物 (01.AI)</option>
          <option value="https://api.groq.com/openai/v1">Groq</option>
          <option value="https://api.together.xyz/v1">Together AI</option>
          <option value="https://generativelanguage.googleapis.com/v1beta/openai">Google (Gemini API)</option>
        </select>
        <label class="ipr-field-label">Base URL <span class="ipr-required">*</span></label>
        <input class="ipr-base-url" type="text" placeholder="https://www.vibeapi.cn/v1">
        <label class="ipr-field-label">API Key <span class="ipr-required">*</span></label>
        <div class="ipr-input-group">
          <input class="ipr-api-key" type="password" placeholder="sk-...">
          <button class="ipr-icon-btn ipr-toggle-key" type="button" title="显示/隐藏" aria-label="显示或隐藏 API Key">
            <svg class="ipr-eye-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M2.1 12s3.5-6 9.9-6 9.9 6 9.9 6-3.5 6-9.9 6-9.9-6-9.9-6Z"></path>
              <circle cx="12" cy="12" r="3"></circle>
            </svg>
          </button>
        </div>
        <label class="ipr-field-label">默认模型 <span class="ipr-required">*</span></label>
        <div class="ipr-input-group">
          <div class="ipr-model-picker">
            <input class="ipr-model-input" type="text" placeholder="手动输入模型名，或点击获取后选择">
            <div class="ipr-model-dropdown">
              <input class="ipr-model-search" type="text" placeholder="搜索模型...">
              <div class="ipr-model-list"></div>
            </div>
          </div>
          <button class="ipr-fetch-btn" type="button">获取</button>
        </div>
        <div class="ipr-settings-status"></div>
        <button class="ipr-save-settings-btn" type="button">保存</button>
      </div>
      <div class="ipr-modal-footer">
        <button class="ipr-copy-btn">仅复制文本</button>
      </div>
    `;

    shadow.appendChild(modal);
    document.body.appendChild(host);
    activeModal = host;
    positionModal(host, img, modal);
    let isModalDragged = false;
    const dragCleanup = makeModalDraggable(host, modal, () => {
      isModalDragged = true;
    });

    const updatePosition = () => {
      if (activeModal === host && document.body.contains(host)) {
        if (isModalDragged) {
          clampModalToViewport(host, modal);
        } else {
          positionModal(host, img, modal);
        }
      }
    };
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);
    window.visualViewport?.addEventListener("scroll", updatePosition);
    window.visualViewport?.addEventListener("resize", updatePosition);
    activeModalCleanup = () => {
      dragCleanup();
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
      window.visualViewport?.removeEventListener("scroll", updatePosition);
      window.visualViewport?.removeEventListener("resize", updatePosition);
    };

    modal.querySelector(".ipr-modal-close").addEventListener("click", removeModal);
    modal.querySelector(".ipr-settings-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      chrome.runtime.sendMessage({ type: "openOptions" });
    });

    const copyBtn = modal.querySelector(".ipr-copy-btn");
    copyBtn.addEventListener("click", () => {
      const pre = modal.querySelector(".ipr-result-json");
      if (!pre) return;
      navigator.clipboard.writeText(pre.textContent).then(() => {
        copyBtn.textContent = "已复制";
        setTimeout(() => {
          copyBtn.textContent = "仅复制文本";
        }, 1500);
      });
    });

    const tabState = { json: null, zh: null, en: null };
    const msgTypes = { json: "analyzeImage", zh: "analyzeImageZh", en: "analyzeImageEn" };
    const jsonTranslateState = {
      translated: null,
      showingTranslated: false,
      error: null,
    };
    const instructionInput = modal.querySelector(".ipr-instruction-input");
    instructionInput?.addEventListener("input", () => requestAnimationFrame(updatePosition));
    let activeTab = "json";

    function renderBody(tab) {
      const body = modal.querySelector(".ipr-modal-body");
      if (!body) return;
      const state = tabState[tab];
      if (state === null) {
        body.innerHTML = `<div class="ipr-idle"><button class="ipr-generate-btn">生成提示词</button></div>`;
        body.querySelector(".ipr-generate-btn").addEventListener("click", () => loadTab(tab));
      } else if (state === "loading") {
        body.innerHTML = `<div class="ipr-loading"><div class="ipr-spinner"></div><span>正在分析图片...</span></div>`;
      } else if (state instanceof Error) {
        body.innerHTML = `<div class="ipr-error">${escapeHtml(state.message)}</div><div class="ipr-idle" style="margin-top:12px"><button class="ipr-generate-btn">重新生成</button></div>`;
        body.querySelector(".ipr-generate-btn").addEventListener("click", () => {
          tabState[tab] = null;
          loadTab(tab);
        });
      } else {
        let display = tab === "json" && jsonTranslateState.showingTranslated && jsonTranslateState.translated
          ? jsonTranslateState.translated
          : state;
        if (tab === "json") {
          try {
            display = JSON.stringify(JSON.parse(display), null, 2);
          } catch {
            display = display;
          }
        }
        const translateButtonHtml = tab === "json"
          ? `<button class="ipr-translate-btn" type="button">${jsonTranslateState.showingTranslated ? "查看原文" : "翻译"}</button>`
          : "";
        const translateErrorHtml = tab === "json" && jsonTranslateState.error
          ? `<div class="ipr-error" style="margin-bottom:12px">${escapeHtml(jsonTranslateState.error)}</div>`
          : "";
        body.innerHTML = `<div class="ipr-result-actions"><button class="ipr-edit-btn" type="button">编辑</button>${translateButtonHtml}<button class="ipr-regenerate-btn" type="button">重新生成</button></div>${translateErrorHtml}<pre class="ipr-result-json">${escapeHtml(display)}</pre>`;
        const pre = body.querySelector(".ipr-result-json");
        const editBtn = body.querySelector(".ipr-edit-btn");
        const translateBtn = body.querySelector(".ipr-translate-btn");
        const regenerateBtn = body.querySelector(".ipr-regenerate-btn");
        if (translateBtn && !jsonTranslateState.translated) translateBtn.disabled = true;
        editBtn.addEventListener("click", () => {
          const isEditing = pre.contentEditable === "true";
          if (isEditing) {
            pre.contentEditable = "false";
            if (tab === "json" && jsonTranslateState.showingTranslated) {
              jsonTranslateState.translated = pre.textContent;
            } else {
              tabState[tab] = pre.textContent;
              if (tab === "json") {
                jsonTranslateState.translated = null;
                jsonTranslateState.showingTranslated = false;
                jsonTranslateState.error = "内容已编辑，请重新生成以获得对应的中文版本。";
              }
            }
            editBtn.textContent = "编辑";
            editBtn.classList.remove("ipr-saving");
          } else {
            pre.contentEditable = "true";
            pre.focus();
            editBtn.textContent = "保存";
            editBtn.classList.add("ipr-saving");
          }
        });
        translateBtn?.addEventListener("click", toggleJsonTranslation);
        regenerateBtn.addEventListener("click", () => loadTab(tab, { force: true }));
      }
      requestAnimationFrame(updatePosition);
    }

    function resetJsonTranslation() {
      jsonTranslateState.translated = null;
      jsonTranslateState.showingTranslated = false;
      jsonTranslateState.error = null;
    }

    function toggleJsonTranslation() {
      if (activeTab !== "json" || !jsonTranslateState.translated) return;
      jsonTranslateState.error = null;
      jsonTranslateState.showingTranslated = !jsonTranslateState.showingTranslated;
      renderBody("json");
    }

    function loadTab(tab, options = {}) {
      if (tabState[tab] === "loading") return;
      if (!options.force && tabState[tab] !== null && !(tabState[tab] instanceof Error)) return;
      if (tab === "json") resetJsonTranslation();
      tabState[tab] = "loading";
      renderBody(tab);
      try {
        let finished = false;
        const timeoutId = setTimeout(() => {
          if (finished || tabState[tab] !== "loading") return;
          finished = true;
          tabState[tab] = new Error("请求超时，请检查图片是否可访问、API Key、Base URL 和模型名。");
          if (activeTab === tab) renderBody(tab);
        }, REQUEST_TIMEOUT_MS);

        chrome.runtime.sendMessage({
          type: msgTypes[tab],
          imageUrl: src,
          editInstruction: instructionInput?.value.trim() || "",
        }, (res) => {
          if (finished) return;
          finished = true;
          clearTimeout(timeoutId);

          if (chrome.runtime.lastError) {
            tabState[tab] = new Error(chrome.runtime.lastError.message || "扩展消息通道异常，请刷新页面后重试。");
          } else if (!res || !res.success) {
            tabState[tab] = new Error(res?.error || "未知错误，请检查设置。");
          } else {
            tabState[tab] = res.result;
            if (tab === "json") {
              jsonTranslateState.translated = res.translatedResult || null;
              jsonTranslateState.showingTranslated = false;
              jsonTranslateState.error = res.translatedResult ? null : "本次生成未返回中文 JSON，请重新生成。";
            }
          }
          if (activeTab === tab) renderBody(tab);
        });
      } catch {
        tabState[tab] = new Error("扩展已更新，请刷新页面后重试。");
        if (activeTab === tab) renderBody(tab);
      }
    }

    modal.querySelectorAll(".ipr-tab").forEach((tabEl) => {
      tabEl.addEventListener("click", () => {
        modal.querySelectorAll(".ipr-tab").forEach((t) => t.classList.remove("ipr-tab-active"));
        tabEl.classList.add("ipr-tab-active");
        activeTab = tabEl.dataset.tab;
        renderBody(activeTab);
      });
    });

    renderBody("json");
  }

  function positionModal(host, img, modal) {
    const rect = img.getBoundingClientRect();
    const viewport = window.visualViewport || window;
    const viewportWidth = viewport.width || window.innerWidth;
    const viewportHeight = viewport.height || window.innerHeight;
    const viewportLeft = viewport.offsetLeft || 0;
    const viewportTop = viewport.offsetTop || 0;
    const modalWidth = Math.min(390, viewportWidth - 32);
    const margin = 12;
    const edgePadding = 8;
    const shadowPadding = 8;
    const minTop = viewportTop + edgePadding;
    const maxBottom = viewportTop + viewportHeight - edgePadding - shadowPadding;
    const availableHeight = Math.max(120, maxBottom - minTop);
    const spaceRight = viewportLeft + viewportWidth - rect.right;
    const spaceLeft = rect.left - viewportLeft;

    host.style.setProperty("--ipr-modal-max-height", `${availableHeight}px`);

    let left;
    if (spaceRight >= modalWidth + margin) {
      left = rect.right + margin;
    } else if (spaceLeft >= modalWidth + margin) {
      left = rect.left - modalWidth - margin;
    } else {
      left = viewportLeft + Math.max(edgePadding, viewportWidth - modalWidth - edgePadding - shadowPadding);
    }

    const measuredHeight = Math.min(modal?.offsetHeight || availableHeight, availableHeight);
    const preferredTop = rect.top;
    const top = Math.min(Math.max(preferredTop, minTop), maxBottom - measuredHeight);

    host.style.left = `${left}px`;
    host.style.top = `${top}px`;
    host.style.visibility = "visible";
  }

  function getViewportMetrics() {
    const viewport = window.visualViewport || window;
    return {
      width: viewport.width || window.innerWidth,
      height: viewport.height || window.innerHeight,
      left: viewport.offsetLeft || 0,
      top: viewport.offsetTop || 0,
    };
  }

  function clampModalToViewport(host, modal) {
    const viewport = getViewportMetrics();
    const edgePadding = 8;
    const shadowPadding = 8;
    const modalWidth = Math.min(modal?.offsetWidth || 390, viewport.width - 32);
    const modalHeight = Math.min(modal?.offsetHeight || viewport.height, viewport.height - edgePadding * 2);
    const minLeft = viewport.left + edgePadding;
    const minTop = viewport.top + edgePadding;
    const maxLeft = viewport.left + viewport.width - modalWidth - edgePadding - shadowPadding;
    const maxTop = viewport.top + viewport.height - modalHeight - edgePadding - shadowPadding;
    const left = Number.parseFloat(host.style.left) || minLeft;
    const top = Number.parseFloat(host.style.top) || minTop;

    host.style.left = `${Math.min(Math.max(left, minLeft), Math.max(minLeft, maxLeft))}px`;
    host.style.top = `${Math.min(Math.max(top, minTop), Math.max(minTop, maxTop))}px`;
    host.style.setProperty("--ipr-modal-max-height", `${Math.max(120, viewport.height - edgePadding * 2 - shadowPadding)}px`);
    host.style.visibility = "visible";
  }

  function makeModalDraggable(host, modal, onDragStart) {
    const header = modal.querySelector(".ipr-modal-header");
    if (!header) return () => {};

    let pointerId = null;
    let startX = 0;
    let startY = 0;
    let startLeft = 0;
    let startTop = 0;

    const handlePointerMove = (e) => {
      if (pointerId !== e.pointerId) return;
      host.style.left = `${startLeft + e.clientX - startX}px`;
      host.style.top = `${startTop + e.clientY - startY}px`;
      clampModalToViewport(host, modal);
    };

    const handlePointerUp = (e) => {
      if (pointerId !== e.pointerId) return;
      pointerId = null;
      header.releasePointerCapture?.(e.pointerId);
      header.removeEventListener("pointermove", handlePointerMove);
      header.removeEventListener("pointerup", handlePointerUp);
      header.removeEventListener("pointercancel", handlePointerUp);
      clampModalToViewport(host, modal);
    };

    const handlePointerDown = (e) => {
      if (e.button !== 0 || e.target.closest("button")) return;
      e.preventDefault();
      e.stopPropagation();
      onDragStart();
      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      startLeft = Number.parseFloat(host.style.left) || 0;
      startTop = Number.parseFloat(host.style.top) || 0;
      header.setPointerCapture?.(e.pointerId);
      header.addEventListener("pointermove", handlePointerMove);
      header.addEventListener("pointerup", handlePointerUp);
      header.addEventListener("pointercancel", handlePointerUp);
    };

    header.addEventListener("pointerdown", handlePointerDown);

    return () => {
      header.removeEventListener("pointerdown", handlePointerDown);
      header.removeEventListener("pointermove", handlePointerMove);
      header.removeEventListener("pointerup", handlePointerUp);
      header.removeEventListener("pointercancel", handlePointerUp);
    };
  }

  function initSettingsPanel(modal, updatePosition) {
    const settingsBtn = modal.querySelector(".ipr-settings-btn");
    const instructionWrap = modal.querySelector(".ipr-instruction-wrap");
    const tabs = modal.querySelector(".ipr-modal-tabs");
    const body = modal.querySelector(".ipr-modal-body");
    const footer = modal.querySelector(".ipr-modal-footer");
    const panel = modal.querySelector(".ipr-settings-panel");
    const backBtn = modal.querySelector(".ipr-settings-back");
    const providerEl = modal.querySelector(".ipr-provider");
    const baseUrlEl = modal.querySelector(".ipr-base-url");
    const apiKeyEl = modal.querySelector(".ipr-api-key");
    const modelInputEl = modal.querySelector(".ipr-model-input");
    const pickerEl = modal.querySelector(".ipr-model-picker");
    const searchEl = modal.querySelector(".ipr-model-search");
    const listEl = modal.querySelector(".ipr-model-list");
    const fetchBtn = modal.querySelector(".ipr-fetch-btn");
    const saveBtn = modal.querySelector(".ipr-save-settings-btn");
    const toggleKeyBtn = modal.querySelector(".ipr-toggle-key");
    const statusEl = modal.querySelector(".ipr-settings-status");
    if (!panel) return;
    const refreshPosition = typeof updatePosition === "function" ? updatePosition : () => {};

    let allModels = [];
    const providerUrls = new Set(
      [...providerEl.options].map((option) => option.value).filter((value) => value !== "custom")
    );

    function showSettings() {
      if (!instructionWrap || !tabs || !body || !footer) return;
      instructionWrap.hidden = true;
      tabs.hidden = true;
      body.hidden = true;
      footer.hidden = true;
      panel.hidden = false;
      loadSettings();
      requestAnimationFrame(refreshPosition);
    }

    function hideSettings() {
      if (!instructionWrap || !tabs || !body || !footer) {
        refreshPosition();
        return;
      }
      panel.hidden = true;
      instructionWrap.hidden = false;
      tabs.hidden = false;
      body.hidden = false;
      footer.hidden = false;
      pickerEl.classList.remove("open");
      requestAnimationFrame(refreshPosition);
    }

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

    function loadSettings() {
      chrome.storage.sync.get(
        { baseUrl: "https://www.vibeapi.cn/v1", apiKey: "", model: "" },
        (cfg) => {
          baseUrlEl.value = cfg.baseUrl;
          apiKeyEl.value = cfg.apiKey;
          modelInputEl.value = cfg.model;
          allModels = cfg.model ? [cfg.model] : [];
          syncProviderFromUrl();
          renderModels();
        }
      );
    }

    function renderModels(filter = "") {
      const keyword = filter.toLowerCase();
      const filtered = keyword
        ? allModels.filter((model) => model.toLowerCase().includes(keyword))
        : allModels;
      if (filtered.length === 0) {
        listEl.innerHTML = `<div class="ipr-model-empty">${allModels.length ? "无匹配模型" : "没有可选模型，可直接手动输入"}</div>`;
        return;
      }
      const selectedModel = modelInputEl.value.trim();
      listEl.innerHTML = filtered
        .map((model) => `<div class="ipr-model-item${model === selectedModel ? " selected" : ""}" data-value="${escapeHtml(model)}">${escapeHtml(model)}</div>`)
        .join("");
    }

    function showStatus(message, type) {
      statusEl.textContent = message;
      statusEl.className = `ipr-settings-status ${type}`;
      window.setTimeout(() => {
        statusEl.textContent = "";
        statusEl.className = "ipr-settings-status";
      }, 3000);
    }

    settingsBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      showSettings();
    });

    backBtn.addEventListener("click", hideSettings);
    if (!settingsBtn) loadSettings();

    providerEl.addEventListener("change", () => {
      const value = providerEl.value;
      if (value !== "custom") {
        baseUrlEl.value = value;
        baseUrlEl.readOnly = true;
      } else {
        baseUrlEl.value = "";
        baseUrlEl.readOnly = false;
        baseUrlEl.focus();
      }
    });

    baseUrlEl.addEventListener("input", syncProviderFromUrl);

    toggleKeyBtn.addEventListener("click", () => {
      apiKeyEl.type = apiKeyEl.type === "password" ? "text" : "password";
    });

    modelInputEl.addEventListener("focus", () => {
      if (allModels.length === 0) return;
      pickerEl.classList.add("open");
      searchEl.value = "";
      renderModels();
    });

    modelInputEl.addEventListener("input", () => {
      if (pickerEl.classList.contains("open")) renderModels(modelInputEl.value);
    });

    searchEl.addEventListener("input", () => renderModels(searchEl.value));

    listEl.addEventListener("click", (e) => {
      const item = e.target.closest(".ipr-model-item");
      if (!item) return;
      modelInputEl.value = item.dataset.value;
      pickerEl.classList.remove("open");
    });

    panel.addEventListener("click", (e) => {
      if (!pickerEl.contains(e.target)) pickerEl.classList.remove("open");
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
      chrome.runtime.sendMessage({ type: "fetchModels", baseUrl, apiKey }, (res) => {
        fetchBtn.disabled = false;
        fetchBtn.textContent = "获取";
        if (chrome.runtime.lastError) {
          showStatus(chrome.runtime.lastError.message || "扩展消息通道异常", "error");
          return;
        }
        if (res?.success) {
          allModels = res.models || [];
          if (!modelInputEl.value.trim() && allModels.length > 0) modelInputEl.value = allModels[0];
          pickerEl.classList.add("open");
          searchEl.value = "";
          renderModels();
          showStatus(`获取到 ${allModels.length} 个模型，也可以手动输入`, "success");
        } else {
          showStatus(`获取失败: ${res?.error || "未知错误"}，可以手动输入模型名`, "error");
        }
      });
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
        window.setTimeout(hideSettings, 450);
      });
    });
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function bindImages() {
    if (!isAlive()) {
      cleanup();
      return;
    }
    document.querySelectorAll("img").forEach((img) => {
      if (img.dataset.iprBound) return;
      if (img.complete) {
        if (isValidImage(img)) attachHover(img);
      } else {
        img.addEventListener("load", () => {
          if (isValidImage(img)) attachHover(img);
        }, { once: true });
      }
    });
  }

  function attachHover(img) {
    img.dataset.iprBound = "1";
    img.addEventListener("mouseenter", () => showButton(img));
    img.addEventListener("mouseleave", () => {
      setTimeout(() => {
        if (activeBtn && !activeBtn.matches(":hover")) removeBtn();
      }, 200);
    });
  }

  bindImages();
  observer = new MutationObserver(() => bindImages());
  observer.observe(document.body, { childList: true, subtree: true });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      removeModal();
    }
  });

  document.addEventListener("mousedown", (e) => {
    if (activeModal && !activeModal.contains(e.target)) removeModal();
  });
})();
