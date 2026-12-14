    (() => {
      "use strict";

      const STORAGE_KEY = "dashlocal_v1";
      const sampleState = {
        appVersion: "1.0.0",
        theme: "dark",
        links: [
          { id: "1", section: "estudios", title: "Google Classroom", url: "https://classroom.google.com", tag: "Clases" },
          { id: "2", section: "estudios", title: "IsardVDI", url: "https://isard.politecnicllevant.cat", tag: "Máquinas virtuales" },
          { id: "3", section: "estudios", title: "Gemini IA", url: "https://gemini.google.com", tag: "Asistente IA" },
          { id: "4", section: "herramientas", title: "GitHub", url: "https://github.com", tag: "Repositorios" },
          { id: "5", section: "herramientas", title: "DevDocs", url: "https://devdocs.io", tag: "Documentación" },
          { id: "6", section: "ocio", title: "YouTube", url: "https://youtube.com", tag: "Vídeo" }
        ],
        deadlines: [
          { id: "d1", title: "Presentación Práctica UT3 IA", startDate: "2026-12-01", targetDate: "2026-12-20" }
        ],
        notes: "• Repasar presentación UT3 IA\n• Verificar exportación completa en JSON",
      };

      const sectionNames = {
        estudios: "Estudios y proyectos",
        herramientas: "Herramientas y utilidades",
        ocio: "Entretenimiento"
      };
      const iconMarkup = {
        book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z"/><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20M8 7h7"/></svg>',
        screen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/></svg>',
        spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7z"/><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>',
        code: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 8-4 4 4 4m8-8 4 4-4 4m-3-11-2 14"/></svg>',
        document: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8m-8 4h6"/></svg>',
        play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z"/></svg>',
        utility: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a4 4 0 0 0-5.3 5.3L4 17l3 3 5.4-5.4a4 4 0 0 0 5.3-5.3l-2.5 2.5-2.8-2.8z"/></svg>',
        search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/></svg>'
      };

      const elements = {
        studies: document.getElementById("studies-links"),
        tools: document.getElementById("tool-links"),
        leisure: document.getElementById("leisure-links"),
        deadlines: document.getElementById("deadline-list"),
        notes: document.getElementById("notes"),
        notesStatus: document.getElementById("notes-status"),
        toast: document.getElementById("toast"),
        themeButton: document.getElementById("theme-button"),
        themeLabel: document.getElementById("theme-label"),
        themeIcon: document.getElementById("theme-icon"),
        importFile: document.getElementById("import-file"),
        searchInput: document.getElementById("search-input"),
        weatherCard: document.getElementById("weather-card"),
        weatherLocation: document.getElementById("weather-location"),
        weatherTemperature: document.getElementById("weather-temperature")
      };

      let toastTimer;
      let legacyWeatherCityFound = false;
      let state = loadState();

      function clone(value) {
        return JSON.parse(JSON.stringify(value));
      }

      function isValidState(value) {
        if (!value || typeof value !== "object" || Array.isArray(value) || typeof value.appVersion !== "string") return false;
        if (!["dark", "light"].includes(value.theme) || !Array.isArray(value.links) || !Array.isArray(value.deadlines) || typeof value.notes !== "string") return false;
        if (value.weatherCity !== undefined && typeof value.weatherCity !== "string") return false;
        const validLinks = value.links.every((link) => {
          if (!link || typeof link.id !== "string" || typeof link.title !== "string" || typeof link.tag !== "string" || !["estudios", "herramientas", "ocio"].includes(link.section) || typeof link.url !== "string") return false;
          try { return ["http:", "https:"].includes(new URL(link.url).protocol); } catch { return false; }
        });
        const validDeadlines = value.deadlines.every((deadline) =>
          deadline && typeof deadline.id === "string" && typeof deadline.title === "string" &&
          isDateString(deadline.startDate) && isDateString(deadline.targetDate)
        );
        return validLinks && validDeadlines;
      }

      function isDateString(value) {
        if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
        const [year, month, day] = value.split("-").map(Number);
        const date = new Date(year, month - 1, day);
        return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
      }

      function loadState() {
        try {
          const saved = localStorage.getItem(STORAGE_KEY);
          if (saved === null) return clone(sampleState);
          const parsed = JSON.parse(saved);
          if (isValidState(parsed)) {
            legacyWeatherCityFound = Object.prototype.hasOwnProperty.call(parsed, "weatherCity");
            return normalizeState(parsed);
          }
          window.setTimeout(() => showToast("Los datos guardados no tienen un formato válido; se muestran los datos de ejemplo.", true), 0);
        } catch (error) {
          window.setTimeout(() => showToast("No se pudieron leer los datos guardados: " + error.message, true), 0);
        }
        return clone(sampleState);
      }

      function normalizeState(value) {
        const normalized = { ...value, appVersion: "1.0.0" };
        delete normalized.weatherCity;
        return normalized;
      }

      function persistState() {
        state.appVersion = "1.0.0";
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
          return true;
        } catch (error) {
          showToast("No se pudo guardar en este dispositivo: " + error.message, true);
          return false;
        }
      }

      function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, (char) => ({
          "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
        })[char]);
      }

      function iconFor(link) {
        const text = `${link.title} ${link.tag}`.toLowerCase();
        if (link.section === "ocio" || /vídeo|video|play/.test(text)) return iconMarkup.play;
        if (/classroom|clase|curso|estudio/.test(text)) return iconMarkup.book;
        if (/vdi|máquina|maquina|servidor/.test(text)) return iconMarkup.screen;
        if (/ia|asistente|inteligencia/.test(text)) return iconMarkup.spark;
        if (/github|repositorio|código|codigo/.test(text)) return iconMarkup.code;
        if (/doc|documentación|documentacion/.test(text)) return iconMarkup.document;
        return iconMarkup.utility;
      }

      function safeHref(url) {
        try {
          const parsed = new URL(url);
          return ["http:", "https:"].includes(parsed.protocol) ? parsed.href : "#";
        } catch { return "#"; }
      }

      function renderLinkCard(link) {
        return `<article class="link-card">
          <a class="link-main" href="${escapeHTML(safeHref(link.url))}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHTML(link.title)}, abrir en una pestaña nueva">
            <span class="link-glyph">${iconFor(link)}</span>
            <span class="link-copy"><span class="link-title">${escapeHTML(link.title)}</span><span class="link-tag">${escapeHTML(link.tag)}</span></span>
          </a>
          <button class="delete-link" type="button" data-delete-link="${escapeHTML(link.id)}" aria-label="Eliminar ${escapeHTML(link.title)}" title="Eliminar enlace">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16m-10 4v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3"/></svg>
          </button>
        </article>`;
      }

      function renderToolPill(link) {
        return `<a class="tool-pill" href="${escapeHTML(safeHref(link.url))}" target="_blank" rel="noopener noreferrer">${iconMarkup.utility}<span>${escapeHTML(link.title)}</span></a>`;
      }

      function localDate(value) {
        return new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", year: "numeric" }).format(new Date(`${value}T12:00:00`));
      }

      function localDateString(date) {
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
      }

      function dayNumber(date) {
        return Math.floor(new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime() / 86400000);
      }

      function renderDeadline(deadline) {
        const today = new Date();
        const todayIndex = dayNumber(today);
        const startIndex = dayNumber(new Date(`${deadline.startDate}T12:00:00`));
        const targetIndex = dayNumber(new Date(`${deadline.targetDate}T12:00:00`));
        const days = targetIndex - todayIndex;
        const duration = Math.max(1, targetIndex - startIndex);
        const progress = Math.max(0, Math.min(100, ((todayIndex - startIndex) / duration) * 100));
        const message = days < 0 ? `Hace ${Math.abs(days)} días` : days === 0 ? "Hoy" : `${days} días`;
        return `<article class="deadline-card">
          <div class="deadline-top">
            <div><h3 class="deadline-title">${escapeHTML(deadline.title)}</h3><div class="deadline-date">Fecha límite · ${localDate(deadline.targetDate)}</div></div>
            <div class="days-left">${message}<small>${days === 1 || days === -1 ? "día restante" : days === 0 ? "para hoy" : days < 0 ? "de retraso" : "restantes"}</small></div>
            <button class="deadline-remove" type="button" data-delete-deadline="${escapeHTML(deadline.id)}" aria-label="Eliminar recordatorio ${escapeHTML(deadline.title)}" title="Eliminar recordatorio">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16m-10 4v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3"/></svg>
            </button>
          </div>
          <div class="progress-track" role="progressbar" aria-label="Progreso hasta ${escapeHTML(deadline.title)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(progress)}"><div class="progress-fill" style="width:${progress}%"></div></div>
        </article>`;
      }

      function render() {
        elements.studies.innerHTML = "";
        elements.tools.innerHTML = "";
        elements.leisure.innerHTML = "";
        const groups = {
          estudios: state.links.filter((link) => link.section === "estudios"),
          herramientas: state.links.filter((link) => link.section === "herramientas"),
          ocio: state.links.filter((link) => link.section === "ocio")
        };
        elements.studies.innerHTML = groups.estudios.length ? groups.estudios.map(renderLinkCard).join("") : '<div class="empty-state">Aún no tienes enlaces de estudio. Añade uno para empezar.</div>';
        elements.tools.innerHTML = groups.herramientas.length ? groups.herramientas.map(renderToolPill).join("") : '<div class="empty-state">Tus herramientas aparecerán aquí.</div>';
        elements.leisure.innerHTML = groups.ocio.length ? groups.ocio.map(renderToolPill).join("") : '<span class="empty-state">Añade un enlace de ocio para verlo aquí.</span>';
        elements.deadlines.innerHTML = state.deadlines.length ? state.deadlines.map(renderDeadline).join("") : '<div class="empty-state">No tienes fechas próximas. Puedes añadir un recordatorio.</div>';
        elements.notes.value = state.notes;
        document.documentElement.dataset.theme = state.theme;
        updateThemeButton();
        updateCounts(groups);
        applyFilter(document.querySelector('.nav-item[aria-pressed="true"]')?.dataset.filter || "todo");
      }

      function updateCounts(groups) {
        document.getElementById("count-todo").textContent = state.links.length;
        document.getElementById("count-estudios").textContent = groups.estudios.length;
        document.getElementById("count-herramientas").textContent = groups.herramientas.length;
        document.getElementById("count-ocio").textContent = groups.ocio.length;
      }

      function applyFilter(section) {
        document.querySelectorAll(".nav-item").forEach((button) => {
          button.setAttribute("aria-pressed", String(button.dataset.filter === section));
        });
        document.getElementById("studies-panel").hidden = !["todo", "estudios"].includes(section);
        document.getElementById("tools-panel").hidden = !["todo", "herramientas"].includes(section);
        document.getElementById("entertainment-panel").hidden = !["todo", "ocio"].includes(section);
      }

      function updateThemeButton() {
        const light = state.theme === "light";
        elements.themeLabel.textContent = light ? "Cambiar a modo oscuro" : "Cambiar a modo claro";
        elements.themeButton.setAttribute("aria-label", elements.themeLabel.textContent);
        elements.themeIcon.innerHTML = light
          ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>'
          : '<path d="M20.5 15.2A8.5 8.5 0 0 1 8.8 3.5 8.6 8.6 0 1 0 20.5 15.2z"/>';
      }

      function showToast(message, isError = false) {
        elements.toast.textContent = message;
        elements.toast.classList.toggle("error", isError);
        elements.toast.classList.add("visible");
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => elements.toast.classList.remove("visible"), 3600);
      }

      function makeId(prefix) {
        return `${prefix}${globalThis.crypto?.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`}`;
      }

      function openDialog(id) {
        const dialog = document.getElementById(id);
        if (dialog && !dialog.open) dialog.showModal();
      }

      document.querySelectorAll("[data-open-dialog]").forEach((button) => {
        button.addEventListener("click", () => openDialog(button.dataset.openDialog));
      });
      document.querySelectorAll("[data-close-dialog]").forEach((button) => {
        button.addEventListener("click", () => button.closest("dialog").close());
      });

      document.getElementById("link-form").addEventListener("submit", (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        let url;
        try {
          url = new URL(String(data.get("url")).trim());
          if (!["http:", "https:"].includes(url.protocol)) throw new Error("Usa una dirección web HTTP o HTTPS.");
        } catch {
          document.getElementById("link-url").setCustomValidity("Introduce una URL válida que empiece por https:// o http://.");
          document.getElementById("link-url").reportValidity();
          return;
        }
        const urlInput = document.getElementById("link-url");
        urlInput.setCustomValidity("");
        const link = {
          id: makeId("l"),
          section: String(data.get("section")),
          title: String(data.get("title")).trim(),
          url: url.href,
          tag: String(data.get("tag")).trim()
        };
        if (!link.title || !link.tag) return;
        state.links.push(link);
        persistState();
        render();
        form.reset();
        event.currentTarget.closest("dialog").close();
        showToast(`Enlace «${link.title}» añadido a ${sectionNames[link.section]}.`);
      });

      document.getElementById("link-url").addEventListener("input", (event) => event.currentTarget.setCustomValidity(""));

      document.getElementById("deadline-form").addEventListener("submit", (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        const targetDate = String(data.get("targetDate"));
        if (!isDateString(targetDate)) {
          document.getElementById("deadline-date").reportValidity();
          return;
        }
        const deadline = {
          id: makeId("d"),
          title: String(data.get("title")).trim(),
          startDate: localDateString(new Date()),
          targetDate
        };
        if (!deadline.title) return;
        state.deadlines.push(deadline);
        persistState();
        render();
        form.reset();
        event.currentTarget.closest("dialog").close();
        showToast(`Recordatorio «${deadline.title}» guardado.`);
      });

      document.addEventListener("click", (event) => {
        const deleteLink = event.target.closest("[data-delete-link]");
        if (deleteLink) {
          event.preventDefault();
          event.stopPropagation();
          const link = state.links.find((item) => item.id === deleteLink.dataset.deleteLink);
          state.links = state.links.filter((item) => item.id !== deleteLink.dataset.deleteLink);
          persistState();
          render();
          if (link) showToast(`Enlace «${link.title}» eliminado.`);
          return;
        }
        const deleteDeadline = event.target.closest("[data-delete-deadline]");
        if (deleteDeadline) {
          const deadline = state.deadlines.find((item) => item.id === deleteDeadline.dataset.deleteDeadline);
          state.deadlines = state.deadlines.filter((item) => item.id !== deleteDeadline.dataset.deleteDeadline);
          persistState();
          render();
          if (deadline) showToast(`Recordatorio «${deadline.title}» eliminado.`);
        }
      });

      document.querySelectorAll(".nav-item").forEach((button) => {
        button.addEventListener("click", () => applyFilter(button.dataset.filter));
      });

      elements.notes.addEventListener("input", () => {
        state.notes = elements.notes.value;
        if (persistState()) {
          elements.notesStatus.textContent = "Guardado en este dispositivo";
          elements.notesStatus.classList.remove("error");
        } else {
          elements.notesStatus.textContent = "No se pudo guardar";
          elements.notesStatus.classList.add("error");
        }
      });

      elements.themeButton.addEventListener("click", () => {
        state.theme = state.theme === "dark" ? "light" : "dark";
        document.documentElement.dataset.theme = state.theme;
        updateThemeButton();
        persistState();
      });

      document.getElementById("export-button").addEventListener("click", () => {
        const data = new Blob([JSON.stringify(state, null, 2)], { type: "application/json;charset=utf-8" });
        const downloadUrl = URL.createObjectURL(data);
        const anchor = document.createElement("a");
        anchor.href = downloadUrl;
        anchor.download = "dashlocal-backup.json";
        document.body.append(anchor);
        anchor.click();
        anchor.remove();
        URL.revokeObjectURL(downloadUrl);
        showToast("Se ha exportado todo tu espacio en un archivo JSON.");
      });

      document.getElementById("import-button").addEventListener("click", () => elements.importFile.click());
      elements.importFile.addEventListener("change", async (event) => {
        const input = event.currentTarget;
        const [file] = input.files;
        if (!file) return;
        try {
          const imported = JSON.parse(await file.text());
          if (!isValidState(imported)) throw new Error("El archivo no contiene un estado DashLocal válido.");
          state = normalizeState(imported);
          persistState();
          render();
          showToast("Se han importado enlaces, fechas, notas y tema correctamente.");
        } catch (error) {
          showToast("No se pudo importar el archivo: " + error.message, true);
        } finally {
          input.value = "";
        }
      });

      async function loadWeatherForCurrentLocation() {
        elements.weatherCard.hidden = true;
        elements.weatherLocation.textContent = "";
        elements.weatherTemperature.textContent = "--°C";
        if (!navigator.geolocation) {
          console.info("DashLocal: este navegador no ofrece geolocalización.");
          return;
        }

        try {
          const position = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
              enableHighAccuracy: false,
              timeout: 12000,
              maximumAge: 300000
            });
          });
          const { latitude, longitude } = position.coords;
          if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90 || !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
            throw new Error("El navegador devolvió coordenadas no válidas.");
          }

          const forecastUrl = new URL("https://api.open-meteo.com/v1/forecast");
          forecastUrl.searchParams.set("latitude", String(latitude));
          forecastUrl.searchParams.set("longitude", String(longitude));
          forecastUrl.searchParams.set("current", "temperature_2m");
          forecastUrl.searchParams.set("temperature_unit", "celsius");

          const reverseGeocodingUrl = new URL("https://api.bigdatacloud.net/data/reverse-geocode-client");
          reverseGeocodingUrl.searchParams.set("latitude", String(latitude));
          reverseGeocodingUrl.searchParams.set("longitude", String(longitude));
          reverseGeocodingUrl.searchParams.set("localityLanguage", "es");

          const [forecastResponse, locationResponse] = await Promise.all([
            fetch(forecastUrl),
            fetch(reverseGeocodingUrl)
          ]);
          if (!forecastResponse.ok) {
            throw new Error(`Open-Meteo respondió con el código ${forecastResponse.status}.`);
          }
          if (!locationResponse.ok) {
            throw new Error(`BigDataCloud respondió con el código ${locationResponse.status}.`);
          }

          const [forecastData, locationData] = await Promise.all([
            forecastResponse.json(),
            locationResponse.json()
          ]);
          const temperature = forecastData?.current?.temperature_2m;
          const city = [locationData?.city, locationData?.locality]
            .find((place) => typeof place === "string" && place.trim());
          if (!Number.isFinite(temperature)) {
            throw new Error("Open-Meteo no devolvió una temperatura actual válida.");
          }
          if (!city) {
            throw new Error("BigDataCloud no devolvió una ciudad para estas coordenadas.");
          }

          const locationParts = [city, locationData.principalSubdivision, locationData.countryName]
            .filter((part, index, parts) => typeof part === "string" && part.trim() && parts.indexOf(part) === index);
          elements.weatherLocation.textContent = locationParts.join(", ");
          elements.weatherTemperature.textContent = `${new Intl.NumberFormat("es-ES", { maximumFractionDigits: 1 }).format(temperature)}°C`;
          elements.weatherCard.hidden = false;
        } catch (error) {
          elements.weatherCard.hidden = true;
          elements.weatherLocation.textContent = "";
          elements.weatherTemperature.textContent = "--°C";
          console.info("DashLocal: no se pudo mostrar el tiempo para la ubicación actual.", error);
        }
      }

      const searchEngines = {
        "!g": (query) => `https://www.google.com/search?q=${encodeURIComponent(query)}`,
        "!yt": (query) => `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`,
        "!gh": (query) => `https://github.com/search?q=${encodeURIComponent(query)}`,
        "!w": (query) => `https://es.wikipedia.org/w/index.php?search=${encodeURIComponent(query)}`,
        "!d": (query) => `https://duckduckgo.com/?q=${encodeURIComponent(query)}`,
        "!ai": (query) => `https://gemini.google.com/app?prompt=${encodeURIComponent(query)}`
      };

      function performSearch(rawQuery, selectedCommand = null) {
        const query = rawQuery.trim();
        if (!query) {
          elements.searchInput.focus();
          return;
        }
        const commandMatch = query.match(/^(!g|!yt|!gh|!w|!d|!ai)(?:\s+|$)/i);
        const command = selectedCommand || commandMatch?.[1].toLowerCase() || "!g";
        const searchTerms = selectedCommand
          ? query
          : commandMatch
            ? query.slice(commandMatch[0].length).trim()
            : query;
        const destination = searchEngines[command](searchTerms);
        window.open(destination, "_blank", "noopener,noreferrer");
      }

      document.getElementById("search-form").addEventListener("submit", (event) => {
        event.preventDefault();
        performSearch(elements.searchInput.value);
      });

      document.querySelectorAll("[data-command]").forEach((button) => {
        button.addEventListener("click", () => {
          const currentQuery = elements.searchInput.value.trim();
          const searchTerms = currentQuery.replace(/^(!g|!yt|!gh|!w|!d|!ai)(?:\s+|$)/i, "").trim();
          if (searchTerms) {
            performSearch(searchTerms, button.dataset.command);
          } else {
            elements.searchInput.value = `${button.dataset.command} `;
            elements.searchInput.focus();
          }
        });
      });

      document.addEventListener("keydown", (event) => {
        if (event.key === "/" && !event.ctrlKey && !event.metaKey && !event.altKey && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
          event.preventDefault();
          elements.searchInput.focus();
        }
      });

      function updateClock() {
        const now = new Date();
        document.getElementById("clock-time").textContent = new Intl.DateTimeFormat("es-ES", { hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(now);
        document.getElementById("clock-date").textContent = new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long" }).format(now);
        document.getElementById("today-badge").textContent = new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(now);
      }

      render();
      updateClock();
      window.setInterval(updateClock, 1000);
      try {
        if (localStorage.getItem(STORAGE_KEY) === null || legacyWeatherCityFound) persistState();
      } catch (error) {
        showToast("No se pudo acceder al almacenamiento local: " + error.message, true);
      }
      void loadWeatherForCurrentLocation();
    })();
