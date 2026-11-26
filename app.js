/**
 * ============================================================================
 * POTUDO FF — CONTROLADOR SPA, LOJA INTEGRADA E DEMONSTRAÇÃO
 * ============================================================================
 */

(function () {
  const cfg = window.SITE_CONFIG;
  const analytics = window.POTUDO_ANALYTICS;

  if (!cfg) {
    console.error("SITE_CONFIG não encontrado. Verifique o arquivo site.config.js.");
    return;
  }

  const viewHome = document.getElementById("view-home");
  const viewStore = document.getElementById("view-store");
  const viewCheckout = document.getElementById("view-checkout");

  const channelStack = document.getElementById("channel-stack");
  const productsStack = document.getElementById("products-stack");

  const btnStoreBack = document.getElementById("btn-store-back");

  const checkoutHeading = document.getElementById("checkout-heading");
  const checkoutLoading = document.getElementById("checkout-loading");
  const checkoutFrameWrap = document.getElementById("checkout-frame-wrap");
  const checkoutFallback = document.getElementById("checkout-fallback");
  const btnCheckoutBack = document.getElementById("btn-checkout-back");
  const btnCheckoutFallbackBack = document.getElementById("btn-checkout-fallback-back");

  const osModal = document.getElementById("os-modal");
  const osModalClose = document.getElementById("os-modal-close");
  const osModalProduct = document.getElementById("os-modal-product");
  const btnOsAndroid = document.getElementById("btn-os-android");
  const btnOsIos = document.getElementById("btn-os-ios");

  let currentView = "home";
  let isTransitioning = false;
  let storeRendered = false;
  let selectedProduct = null;
  let checkoutLoadTimer = null;

  // --------------------------------------------------------------------------
  // Utilitários
  // --------------------------------------------------------------------------
  function isValidUrl(value) {
    return typeof value === "string" && /^https?:\/\/.+/i.test(value.trim());
  }

  function isValidRelativeOrUrl(value) {
    return typeof value === "string" && value.trim().length > 0;
  }

  function buildWhatsappUrl() {
    const wa = cfg.channels.whatsapp || {};
    const digits = String(wa.phone || "").replace(/\D/g, "");
    if (!digits) return "";
    const base = `https://wa.me/${digits}`;
    const msg = typeof wa.message === "string" ? wa.message.trim() : "";
    return msg ? `${base}?text=${encodeURIComponent(msg)}` : base;
  }

  function formatBRL(value) {
    return Number(value || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  }

  function createSvgIcon(type) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("aria-hidden", "true");

    if (type === "discord") {
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("fill", "currentColor");
      svg.setAttribute("width", "22");
      svg.setAttribute("height", "22");
      const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
      p.setAttribute(
        "d",
        "M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"
      );
      svg.appendChild(p);
      return svg;
    }

    if (type === "whatsapp") {
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("fill", "currentColor");
      svg.setAttribute("width", "22");
      svg.setAttribute("height", "22");
      const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
      p.setAttribute(
        "d",
        "M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375a9.92 9.92 0 0 0 4.75 1.219h.005c5.516 0 9.969-4.453 9.969-9.969C22.005 6.453 17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.516.078-1.172.109-1.891-.125-.438-.141-1-.328-1.719-.641-3.016-1.297-4.984-4.344-5.141-4.547-.141-.203-1.219-1.625-1.219-3.094 0-1.469.766-2.188 1.047-2.484.266-.297.594-.375.797-.375.203 0 .406.005.578.016.188.005.438-.078.688.516.25.609.859 2.094.938 2.25.078.156.125.344.031.547-.094.203-.141.328-.297.5-.156.172-.312.391-.453.516-.141.141-.297.297-.125.594.172.297.766 1.266 1.641 2.047 1.125 1 2.078 1.313 2.375 1.469.297.141.469.125.641-.078.172-.203.75-.875.953-1.172.203-.297.406-.25.672-.141.281.094 1.75.828 2.047.984.297.141.5.219.578.344.078.125.078.734-.172 1.438z"
      );
      svg.appendChild(p);
      return svg;
    }

    if (type === "cart") {
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("fill", "none");
      svg.setAttribute("stroke", "currentColor");
      svg.setAttribute("stroke-width", "2");
      svg.setAttribute("stroke-linecap", "round");
      svg.setAttribute("stroke-linejoin", "round");
      svg.setAttribute("width", "21");
      svg.setAttribute("height", "21");
      svg.innerHTML =
        '<circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>';
      return svg;
    }

    if (type === "instagram") {
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("fill", "none");
      svg.setAttribute("stroke", "currentColor");
      svg.setAttribute("stroke-width", "1.9");
      svg.setAttribute("stroke-linecap", "round");
      svg.setAttribute("stroke-linejoin", "round");
      svg.setAttribute("width", "17");
      svg.setAttribute("height", "17");
      svg.innerHTML =
        '<rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>';
      return svg;
    }

    if (type === "tiktok") {
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("fill", "currentColor");
      svg.setAttribute("width", "16");
      svg.setAttribute("height", "16");
      svg.innerHTML =
        '<path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>';
      return svg;
    }

    if (type === "youtube") {
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("fill", "currentColor");
      svg.setAttribute("width", "18");
      svg.setAttribute("height", "18");
      svg.innerHTML =
        '<path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>';
      return svg;
    }

    if (type === "play") {
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("fill", "currentColor");
      svg.setAttribute("width", "16");
      svg.setAttribute("height", "16");
      svg.innerHTML = '<polygon points="6 3 20 12 6 21 6 3"></polygon>';
      return svg;
    }

    if (type === "check") {
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("fill", "none");
      svg.setAttribute("stroke", "currentColor");
      svg.setAttribute("stroke-width", "2.4");
      svg.setAttribute("stroke-linecap", "round");
      svg.setAttribute("stroke-linejoin", "round");
      svg.setAttribute("width", "14");
      svg.setAttribute("height", "14");
      svg.innerHTML = '<path d="M20 6L9 17l-5-5"></path>';
      return svg;
    }

    // Seta direita discreta
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2.2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("width", "18");
    svg.setAttribute("height", "18");
    svg.innerHTML = '<path d="M9 18l6-6-6-6"/>';
    return svg;
  }

  // --------------------------------------------------------------------------
  // Renderização da Tela Inicial
  // --------------------------------------------------------------------------
  function renderHero() {
    const logo = document.getElementById("brand-logo");
    const name = document.getElementById("brand-name");
    const subtitle = document.getElementById("brand-subtitle");
    const socialsWrap = document.getElementById("hero-socials");
    const prompt = document.getElementById("brand-prompt");

    if (cfg.brand.logo) logo.src = cfg.brand.logo;
    name.textContent = cfg.brand.name;
    subtitle.textContent = cfg.brand.subtitle;
    prompt.textContent = cfg.brand.prompt;

    if (socialsWrap) {
      socialsWrap.innerHTML = "";
      const socials = cfg.brand.socials || {};
      const items = [
        { key: "instagram", label: "Instagram", url: socials.instagram },
        { key: "tiktok", label: "TikTok", url: socials.tiktok },
        { key: "youtube", label: "YouTube", url: socials.youtube }
      ];

      items.forEach((item) => {
        const hasLink = isValidUrl(item.url);
        const node = document.createElement(hasLink ? "a" : "span");
        node.className = "social-pill";
        if (hasLink) {
          node.href = item.url.trim();
          node.setAttribute("aria-label", item.label);
        } else {
          node.setAttribute("aria-hidden", "true");
        }
        node.appendChild(createSvgIcon(item.key));
        socialsWrap.appendChild(node);
      });
    }
  }

  function createChannelButton({ channelKey, iconType, title, description, href, onClick }) {
    const hasDestination = channelKey === "site" || isValidUrl(href);
    const el = document.createElement(hasDestination && href ? "a" : "button");
    el.className = hasDestination
      ? `channel-card channel-card--${channelKey}`
      : `channel-card channel-card--${channelKey} channel-card--unavailable`;

    if (hasDestination && href) {
      el.href = href;
      el.addEventListener("click", () => {
        if (analytics) analytics.trackChannelClick(channelKey);
      });
    } else if (channelKey === "site") {
      el.type = "button";
      el.addEventListener("click", onClick);
    } else {
      el.type = "button";
      el.disabled = true;
      el.setAttribute("aria-disabled", "true");
    }

    const iconWrap = document.createElement("span");
    iconWrap.className = "channel-card__icon";
    iconWrap.appendChild(createSvgIcon(iconType));

    const body = document.createElement("span");
    body.className = "channel-card__body";

    const titleEl = document.createElement("strong");
    titleEl.className = "channel-card__title";
    titleEl.textContent = title;

    const descEl = document.createElement("span");
    descEl.className = "channel-card__desc";
    descEl.textContent = description;

    body.appendChild(titleEl);
    body.appendChild(descEl);

    el.appendChild(iconWrap);
    el.appendChild(body);

    if (hasDestination) {
      const arrow = document.createElement("span");
      arrow.className = "channel-card__arrow";
      arrow.appendChild(createSvgIcon("arrow"));
      el.appendChild(arrow);
    } else {
      const status = document.createElement("span");
      status.className = "channel-card__status";
      status.textContent = "Indisponível";
      el.appendChild(status);
    }

    return el;
  }

  function renderChannels() {
    channelStack.innerHTML = "";
    const discord = cfg.channels.discord || {};
    const whatsapp = cfg.channels.whatsapp || {};
    const site = cfg.channels.site || {};

    channelStack.appendChild(
      createChannelButton({
        channelKey: "discord",
        iconType: "discord",
        title: discord.title,
        description: discord.description,
        href: isValidUrl(discord.url) ? discord.url.trim() : ""
      })
    );

    const waHref = buildWhatsappUrl();
    channelStack.appendChild(
      createChannelButton({
        channelKey: "whatsapp",
        iconType: "whatsapp",
        title: whatsapp.title,
        description: whatsapp.description,
        href: waHref
      })
    );

    channelStack.appendChild(
      createChannelButton({
        channelKey: "site",
        iconType: "cart",
        title: site.title,
        description: site.description,
        onClick: () => {
          if (analytics) analytics.trackChannelClick("site");
          navigateTo("store", true);
        }
      })
    );
  }

  // --------------------------------------------------------------------------
  // Renderização sob demanda da Loja Integrada (somente ao entrar na loja)
  // --------------------------------------------------------------------------
  function renderStoreOnce() {
    if (storeRendered) return;
    storeRendered = true;

    productsStack.innerHTML = "";
    const products = cfg.products || [];

    products.forEach((product) => {
      const card = document.createElement("article");
      card.className = "product-card";
      card.setAttribute("role", "listitem");

      // Mídia (vídeo de demonstração inline, imagem real ou capa tipográfica provisória)
      const media = document.createElement("div");
      media.className = "product-card__media";

      if (product.inlineDemo && isValidRelativeOrUrl(product.inlineDemo.src)) {
        mountInlineDemoInto(media, product);
      } else if (isValidRelativeOrUrl(product.image)) {
        const img = document.createElement("img");
        img.className = "product-card__img";
        img.src = product.image.trim();
        img.alt = product.name;
        img.loading = "lazy";
        img.decoding = "async";
        media.appendChild(img);
      } else {
        const typo = document.createElement("div");
        typo.className = "cover-typo";
        const brandLabel = document.createElement("span");
        brandLabel.className = "cover-typo__brand";
        brandLabel.textContent = cfg.brand.name;
        const titleLabel = document.createElement("span");
        titleLabel.className = "cover-typo__title";
        titleLabel.textContent = product.name;
        typo.appendChild(brandLabel);
        typo.appendChild(titleLabel);
        media.appendChild(typo);
      }

      card.appendChild(media);

      // Conteúdo (somente campos com conteúdo confirmado)
      const content = document.createElement("div");
      content.className = "product-card__content";

      const title = document.createElement("h3");
      title.className = "product-card__name";
      title.textContent = product.name;
      content.appendChild(title);

      if (typeof product.description === "string" && product.description.trim()) {
        const desc = document.createElement("p");
        desc.className = "product-card__desc";
        desc.textContent = product.description.trim();
        content.appendChild(desc);
      }

      const validBenefits = Array.isArray(product.benefits)
        ? product.benefits.map((b) => String(b || "").trim()).filter(Boolean)
        : [];

      if (validBenefits.length > 0) {
        const ul = document.createElement("ul");
        ul.className = "product-card__benefits";
        validBenefits.forEach((item) => {
          const li = document.createElement("li");
          li.appendChild(createSvgIcon("check"));
          const span = document.createElement("span");
          span.textContent = item;
          li.appendChild(span);
          ul.appendChild(li);
        });
        content.appendChild(ul);
      }

      if (typeof product.compatibility === "string" && product.compatibility.trim()) {
        const compat = document.createElement("p");
        compat.className = "product-card__compat";
        compat.innerHTML = "Compatibilidade: ";
        const strong = document.createElement("strong");
        strong.textContent = product.compatibility.trim();
        compat.appendChild(strong);
        content.appendChild(compat);
      }

      // Rodapé: Preço em destaque + Botão "Comprar"
      const footer = document.createElement("div");
      footer.className = "product-card__footer";

      const price = document.createElement("strong");
      price.className = "product-card__price";
      price.textContent = formatBRL(product.price);
      footer.appendChild(price);

      const hasAndroidUrl = isValidUrl(product.checkoutUrls && product.checkoutUrls.android);
      const hasIosUrl = isValidUrl(product.checkoutUrls && product.checkoutUrls.ios);

      if (hasAndroidUrl || hasIosUrl) {
        const buyBtn = document.createElement("button");
        buyBtn.type = "button";
        buyBtn.className = "btn-checkout";
        buyBtn.textContent = "Comprar";
        buyBtn.addEventListener("click", () => openOsModal(product));
        footer.appendChild(buyBtn);
      } else {
        const buyDisabled = document.createElement("button");
        buyDisabled.type = "button";
        buyDisabled.className = "btn-checkout btn-checkout--unavailable";
        buyDisabled.disabled = true;
        buyDisabled.setAttribute("aria-disabled", "true");
        buyDisabled.textContent = "Indisponível";
        footer.appendChild(buyDisabled);
      }

      content.appendChild(footer);
      card.appendChild(content);
      productsStack.appendChild(card);
    });
  }

  function mountInlineDemoInto(container, product) {
    const demo = product.inlineDemo;
    const width = Number(demo.width) || 720;
    const height = Number(demo.height) || 720;

    container.style.aspectRatio = `${width} / ${height}`;

    const coverBtn = document.createElement("button");
    coverBtn.type = "button";
    coverBtn.className = "inline-demo__cover";
    coverBtn.setAttribute("aria-label", `Reproduzir demonstração de ${product.name}`);

    if (isValidRelativeOrUrl(demo.cover)) {
      const poster = document.createElement("img");
      poster.className = "inline-demo__poster";
      poster.src = demo.cover.trim();
      poster.alt = `Demonstração ${product.name}`;
      poster.width = width;
      poster.height = height;
      poster.loading = "lazy";
      poster.decoding = "async";
      coverBtn.appendChild(poster);
    }

    const playBadge = document.createElement("span");
    playBadge.className = "inline-demo__play-icon";
    playBadge.setAttribute("aria-hidden", "true");
    const playSvg = createSvgIcon("play");
    playSvg.setAttribute("width", "26");
    playSvg.setAttribute("height", "26");
    playBadge.appendChild(playSvg);
    coverBtn.appendChild(playBadge);

    coverBtn.addEventListener("click", () => {
      pauseInlineVideos();
      if (analytics) analytics.trackDemoClick(`inline_${product.id}`);

      const video = document.createElement("video");
      video.className = "inline-demo__video";
      video.controls = true;
      video.playsInline = true;
      video.preload = "auto";
      if (isValidRelativeOrUrl(demo.cover)) {
        video.poster = demo.cover.trim();
      }
      // Só define o endereço do MP4 após o toque no play
      video.src = demo.src.trim();

      container.innerHTML = "";
      container.appendChild(video);

      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {});
      }
    });

    container.appendChild(coverBtn);
  }

  function pauseInlineVideos() {
    productsStack.querySelectorAll("video").forEach((video) => {
      if (!video.paused) video.pause();
    });
  }

  // --------------------------------------------------------------------------
  // Seleção de Sistema (Android / iOS) e Checkout Incorporado na Loja
  // --------------------------------------------------------------------------
  function openOsModal(product) {
    selectedProduct = product;
    osModalProduct.textContent = product.name;

    const androidUrl = product.checkoutUrls && product.checkoutUrls.android;
    const iosUrl = product.checkoutUrls && product.checkoutUrls.ios;

    btnOsAndroid.disabled = !isValidUrl(androidUrl);
    btnOsIos.disabled = !isValidUrl(iosUrl);

    osModal.hidden = false;
  }

  function closeOsModal() {
    osModal.hidden = true;
  }

  function showCheckoutFallback() {
    clearTimeout(checkoutLoadTimer);
    checkoutLoading.hidden = true;
    checkoutFrameWrap.innerHTML = "";
    checkoutFallback.hidden = false;
  }

  function openEmbeddedCheckout(product, os, url, pushHistory = true) {
    pauseInlineVideos();
    const osLabel = os === "ios" ? "iOS" : "Android";
    checkoutHeading.textContent = `${product.name} · ${osLabel}`;
    checkoutFallback.hidden = true;
    checkoutLoading.hidden = false;
    checkoutFrameWrap.innerHTML = "";

    if (pushHistory) {
      window.history.pushState(
        { view: "checkout", productId: product.id, os },
        "",
        window.location.href
      );
    }

    const iframe = document.createElement("iframe");
    iframe.className = "checkout-iframe";
    iframe.title = `Checkout ${product.name} (${osLabel})`;
    iframe.src = url;
    iframe.setAttribute("allow", "clipboard-write; payment; fullscreen");

    let settled = false;
    clearTimeout(checkoutLoadTimer);

    iframe.addEventListener("load", () => {
      settled = true;
      clearTimeout(checkoutLoadTimer);
      checkoutLoading.hidden = true;
    });

    iframe.addEventListener("error", () => {
      settled = true;
      showCheckoutFallback();
    });

    // Proteção contra bloqueio silencioso que deixaria o quadro em branco
    checkoutLoadTimer = setTimeout(() => {
      if (!settled) {
        showCheckoutFallback();
      }
    }, 15000);

    checkoutFrameWrap.appendChild(iframe);
    document.body.classList.add("checkout-open");
    viewCheckout.hidden = false;
    currentView = "checkout";
  }

  function closeEmbeddedCheckout() {
    clearTimeout(checkoutLoadTimer);
    document.body.classList.remove("checkout-open");
    viewCheckout.hidden = true;
    checkoutFrameWrap.innerHTML = "";
    checkoutFallback.hidden = true;
    checkoutLoading.hidden = true;
    if (currentView === "checkout") {
      currentView = "store";
    }
  }

  function handleSelectOs(os) {
    if (!selectedProduct) return;
    const url = selectedProduct.checkoutUrls && selectedProduct.checkoutUrls[os];
    if (!isValidUrl(url)) return;

    const product = selectedProduct;
    closeOsModal();
    if (analytics) analytics.trackCheckoutClick(product, os);
    openEmbeddedCheckout(product, os, url.trim(), true);
  }

  btnOsAndroid.addEventListener("click", () => handleSelectOs("android"));
  btnOsIos.addEventListener("click", () => handleSelectOs("ios"));
  osModalClose.addEventListener("click", closeOsModal);
  osModal.addEventListener("click", (e) => {
    if (e.target === osModal) closeOsModal();
  });

  function triggerBackToStore() {
    if (window.history.state && window.history.state.view === "checkout") {
      window.history.back();
    } else {
      closeEmbeddedCheckout();
    }
  }

  btnCheckoutBack.addEventListener("click", triggerBackToStore);
  btnCheckoutFallbackBack.addEventListener("click", triggerBackToStore);

  // --------------------------------------------------------------------------
  // Controle SPA (mesma URL, transição curta, botão Voltar do navegador)
  // --------------------------------------------------------------------------
  function getViewEl(name) {
    if (name === "store") return viewStore;
    return viewHome;
  }

  function navigateTo(targetView, pushHistory) {
    if (currentView === "checkout") {
      closeEmbeddedCheckout();
      if (targetView === "store") return;
    }

    if (isTransitioning || currentView === targetView) return;
    isTransitioning = true;

    if (targetView === "store") {
      renderStoreOnce();
    } else {
      pauseInlineVideos();
    }

    if (pushHistory) {
      // Mantém exatamente a mesma URL principal enquanto registra estado no histórico
      window.history.pushState({ view: targetView }, "", window.location.href);
    }

    const outgoing = getViewEl(currentView);
    const incoming = getViewEl(targetView);

    outgoing.classList.remove("screen--active");
    outgoing.classList.add("screen--hidden");

    setTimeout(() => {
      outgoing.hidden = true;
      incoming.hidden = false;
      void incoming.offsetWidth;
      incoming.classList.remove("screen--hidden");
      incoming.classList.add("screen--active");

      currentView = targetView;
      isTransitioning = false;
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 180);
  }

  btnStoreBack.addEventListener("click", () => {
    if (window.history.state && window.history.state.view === "store") {
      window.history.back();
    } else {
      navigateTo("home", false);
    }
  });

  window.addEventListener("popstate", (event) => {
    const state = event.state || {};
    const stateView = state.view || "home";

    if (stateView === "checkout" && state.productId && state.os) {
      const product = (cfg.products || []).find((p) => p.id === state.productId);
      const url = product && product.checkoutUrls && product.checkoutUrls[state.os];
      if (product && isValidUrl(url)) {
        openEmbeddedCheckout(product, state.os, url.trim(), false);
        return;
      }
    }

    if (currentView === "checkout") {
      closeEmbeddedCheckout();
      if (stateView === "store") return;
    }

    if (stateView !== currentView) {
      navigateTo(stateView, false);
    }
  });

  // --------------------------------------------------------------------------
  // Partículas leves adaptadas ao desempenho e pausa em segundo plano
  // --------------------------------------------------------------------------
  function initBackgroundEffects() {
    const canvas = document.getElementById("bg-particles");
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const lowMem = navigator.deviceMemory && navigator.deviceMemory <= 2;
    const lowCores = navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4;
    let isLowPerf = Boolean(lowMem || lowCores);

    let width = 0;
    let height = 0;
    let particles = [];
    let rafId = null;
    let lastFrameTime = 0;
    let slowFrames = 0;

    function createParticles() {
      const baseCount = width < 600 ? 14 : 20;
      const count = isLowPerf ? Math.max(7, Math.floor(baseCount * 0.5)) : baseCount;

      particles = Array.from({ length: count }, () => {
        const alpha = Number((Math.random() * 0.42 + 0.14).toFixed(2));
        const isRed = Math.random() < 0.72;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          r: Math.random() * 1.9 + 0.8,
          vx: (Math.random() - 0.5) * 0.24,
          vy: -(Math.random() * 0.32 + 0.08),
          color: isRed
            ? `rgba(220, 20, 36, ${alpha})`
            : `rgba(255, 255, 255, ${(alpha * 0.45).toFixed(2)})`
        };
      });
    }

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
      createParticles();
    }

    function frame(now) {
      const minInterval = isLowPerf ? 65 : 42;
      if (now - lastFrameTime < minInterval) {
        rafId = window.requestAnimationFrame(frame);
        return;
      }

      const delta = now - lastFrameTime;
      if (lastFrameTime && delta > 90 && !isLowPerf) {
        slowFrames += 1;
        if (slowFrames >= 6) {
          isLowPerf = true;
          createParticles();
        }
      }
      lastFrameTime = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.y < -8) {
          p.y = height + 8;
          p.x = Math.random() * width;
        }
        if (p.x < -8) p.x = width + 8;
        if (p.x > width + 8) p.x = -8;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(frame);
    }

    resize();
    rafId = window.requestAnimationFrame(frame);

    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        document.body.classList.add("bg-paused");
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else {
        document.body.classList.remove("bg-paused");
        lastFrameTime = 0;
        if (!rafId) {
          rafId = window.requestAnimationFrame(frame);
        }
      }
    });
  }

  // --------------------------------------------------------------------------
  // Painel opcional apenas quando ?analytics=1 estiver na URL
  // --------------------------------------------------------------------------
  async function maybeRenderAnalyticsPanel() {
    const params = new URLSearchParams(window.location.search);
    if (params.get("analytics") !== "1" || !analytics) return;

    let stats = analytics.getLocalSummary();
    if (window.location.protocol === "http:" || window.location.protocol === "https:") {
      try {
        const res = await fetch("/api/stats", { cache: "no-store" });
        if (res.ok) {
          const srv = await res.json();
          if (srv && typeof srv.pageViews === "number") {
            stats = {
              pageViews: Math.max(stats.pageViews, srv.pageViews),
              channels: {
                discord: Math.max(stats.channels.discord || 0, srv.channels?.discord || 0),
                whatsapp: Math.max(stats.channels.whatsapp || 0, srv.channels?.whatsapp || 0),
                site: Math.max(stats.channels.site || 0, srv.channels?.site || 0)
              },
              checkoutClicks: srv.checkoutClicks || stats.checkoutClicks,
              demoClicks: Math.max(stats.demoClicks || 0, srv.demoClicks || 0),
              confirmedSales: Math.max(stats.confirmedSales || 0, srv.confirmedSales || 0)
            };
          }
        }
      } catch {
        // Sem servidor ativo, usa resumo local
      }
    }

    const panel = document.createElement("aside");
    panel.className = "analytics-panel";
    panel.innerHTML = `
      <div class="analytics-panel__title">Painel de Análise — POTUDO FF</div>
      <div class="analytics-panel__grid">
        <div class="analytics-stat"><span>Visitantes (page_view)</span><strong>${stats.pageViews}</strong></div>
        <div class="analytics-stat"><span>Cliques Discord</span><strong>${stats.channels.discord}</strong></div>
        <div class="analytics-stat"><span>Cliques WhatsApp</span><strong>${stats.channels.whatsapp}</strong></div>
        <div class="analytics-stat"><span>Cliques Site</span><strong>${stats.channels.site}</strong></div>
        <div class="analytics-stat"><span>Intenção (Painel Headtrick)</span><strong>${stats.checkoutClicks["painel-headtrick"] || 0}</strong></div>
        <div class="analytics-stat"><span>Intenção (Auxílio de Mira)</span><strong>${stats.checkoutClicks["auxilio-de-mira"] || 0}</strong></div>
        <div class="analytics-stat"><span>Cliques Demonstração</span><strong>${stats.demoClicks}</strong></div>
        <div class="analytics-stat"><span>Vendas confirmadas</span><strong>${stats.confirmedSales}</strong></div>
      </div>
    `;
    document.getElementById("app-shell").appendChild(panel);
  }

  // --------------------------------------------------------------------------
  // Inicialização
  // --------------------------------------------------------------------------
  window.history.replaceState({ view: "home" }, "", window.location.href);
  renderHero();
  renderChannels();
  initBackgroundEffects();

  if (analytics) {
    analytics.init();
  }

  maybeRenderAnalyticsPanel();
})();
