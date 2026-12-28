/* ==========================================================================
   Atlas Coops & Moncef Desk — Unified Client Store & One-Tap Shell (v2.0)
   Storage keys: atlas_coops_profile_v1, atlas_coops_tickets_v1, atlas_coops_qa_v1
   ZERO fabricated client metrics: every client field defaults to placeholder.
   Default deskEmail pre-wired to selibrah13@gmail.com for 1-Tap Email Send.
   ========================================================================== */

(function () {
	"use strict";

	const PROFILE_KEY = "atlas_coops_profile_v1";
	const TICKETS_KEY = "atlas_coops_tickets_v1";
	const QA_STATE_KEY = "atlas_coops_qa_v1";
	const DEFAULT_DESK_EMAIL = "selibrah13@gmail.com";
	const SCHEMA_VERSION = "1.1.0";
	const CONTEXT_UPGRADE_KEYS = [
		"targetInstitution",
		"cityCcIs",
		"meetingDate",
		"pilotOffer",
	];

	const PLACEHOLDER_TOKENS = new Set([
		"[Votre Nom / Structure]",
		"[Votre rôle / titre]",
		"[Ville / CCIS cible]",
		"[Nom de l’institution cible]",
		"[À saisir]",
		"[Téléphone / WhatsApp pro]",
		"[Email pro]",
	]);

	const DEFAULT_PROFILE = Object.freeze({
		schemaVersion: SCHEMA_VERSION,
		identityName: "[Votre Nom / Structure]",
		identityRole: "[Votre rôle / titre]",
		cityCcIs: "Errachidia",
		targetInstitution: "CCIS Drâa-Tafilalet — Errachidia",
		contactPhone: "[Téléphone / WhatsApp pro]",
		contactEmail: "[Email pro]",
		// Essential quick-demo fields (shown first in 1-Tap Quick-Edit Drawer)
		keyNumbers: "[À saisir]",
		meetingDate: "2026-12-29",
		pilotOffer:
			"Pilote 30 jours offert (0 DH · 1 à 5 coopératives) · Pack Coopérative : 200 – 450 DH/mois (indicatif)",
		// "Les Chiffres" — strictly editable, zero invented stats
		yearsExperience: "[À saisir]",
		projectsDelivered: "[À saisir]",
		coopsAccompanied: "[À saisir]",
		whatsappResponseGain: "[À saisir]",
		pilotCohortTarget: "[À saisir]",
		goal30Days: "[À saisir]",
		goal90Days: "[À saisir]",
		goal180Days: "[À saisir]",
		currentServicesSummary: "[À saisir]",
		deskEmail: DEFAULT_DESK_EMAIL,
		deskWhatsApp: "",
		updatedAt: null,
	});

	// Mirrored strictly from agents/team_manifest.json
	const AGENTS_MANIFEST = Object.freeze([
		{
			id: "pitch-architect",
			name: "Pitch & Q&A Architect",
			name_fr: "Architecte Pitch & Q&A",
			name_ar: "مهندس العرض والإقناع",
			badge: "Script & Objections",
			focus:
				"Structure le discours complet (Qui je suis → Réalisations & Les Chiffres → Services Actuels → Projet Futur Steps & Objectifs → Demande de Collab) + réponses Darija & Français aux questions difficiles.",
			deliverables: [
				"Parcours Directeur 4 axes (FR + Darija, 3 min & 7 min)",
				"Simulateur Q&A institutionnel (18 objections)",
				"Grille Pilote 30j (0 DH) & abonnements indicatifs",
			],
			toolHref: "./pitch-builder.html",
			toolLabel: "Ouvrir Pitch Builder",
		},
		{
			id: "institutions-strategist",
			name: "Public Institutions & Coops Strategist",
			name_fr: "Stratège Institutions Publiques & Coopératives",
			name_ar: "استراتيجي المؤسسات العمومية والتعاونيات",
			badge: "CCIS · ODCO · INDH",
			focus:
				"Cadre des partenariats Gagnant-Gagnant avec les Chambres de Commerce (CCIS), CRI, ODCO et INDH : impact mesurable, sans budget public requis pour l’institution, conformité Loi 09-08 (CNDP), et rapport d’impact co-brandé.",
			deliverables: [
				"Note de partenariat 1 page (PDF export)",
				"Matrice d’alignement CCIS / ODCO / INDH",
				"Protocole de mise en relation respectueux des données (Loi 09-08)",
			],
			toolHref: "./qa-simulator.html",
			toolLabel: "Ouvrir Q&A Simulator",
		},
		{
			id: "moncef-specialist",
			name: "Moncef Product Specialist",
			name_fr: "Spécialiste Produit Moncef (منصف)",
			name_ar: "خبير منتج منصف للذكاء الاصطناعي",
			badge: "WhatsApp IA · Sur-Mesure",
			focus:
				"Adapte l’assistant WhatsApp Moncef (éprouvé en production à Casablanca) aux besoins des coopératives marocaines : vente et accueil 24/7 en Darija, Français et Anglais (texte et vocaux), ton personnalisé par coopérative, reprise humaine en 1 clic et suivi clair des commandes.",
			deliverables: [
				"Fiche produit & démo interactive Moncef pour coopératives",
				"Mise en place rapide d’un catalogue pilote sur vos produits",
				"Accompagnement complet, continuité de service et suivi dédié",
			],
			toolHref: "./moncef-demo.html",
			toolLabel: "Ouvrir Démo Moncef",
		},
		{
			id: "portal-comms",
			name: "Portal & Comms Desk",
			name_fr: "Pôle Portail Client & Communications",
			name_ar: "قسم البوابة والتواصل",
			badge: "Portail · Suivi Client",
			focus:
				"Met à jour votre Portail Client mobile + 4 outils interactifs, réceptionne les informations et fichiers envoyés via « Envoyer », et coordonne les communications validées.",
			deliverables: [
				"Portail Client accessible sur mobile et ordinateur",
				"Boîte de réception directe (briefs, chiffres, documents)",
				"Envois test & communications institutionnelles validées",
			],
			toolHref: "./collab-onepager.html",
			toolLabel: "Ouvrir One-Pager PDF",
		},
	]);

	// 4 Essential Fields shown first in Quick-Edit Drawer ("Mes Infos — 30 sec")
	const ESSENTIAL_FIELDS_META = Object.freeze([
		{
			key: "identityName",
			label: "Votre Nom / Structure",
			placeholder: "Ex. Coopérative / Projet",
			group: "essential",
			hint: "Affiché sur le Pitch & le PDF",
		},
		{
			key: "cityCcIs",
			label: "Ville / Chambre cible",
			placeholder: "Ex. Errachidia · CCIS Drâa-Tafilalet",
			group: "essential",
			hint: "Ex. CCIS, ODCO, CRI ou ville",
		},
		{
			key: "keyNumbers",
			label: "Vos Chiffres clés",
			placeholder: "Ex. 3 ans, 12 projets, 8 coops (réels uniquement)",
			group: "essential",
			hint: "Résumé factuel prêt pour le RDV",
		},
		{
			key: "meetingDate",
			label: "Date du RDV",
			placeholder: "Ex. 2026-12-29",
			group: "essential",
			hint: "Utilisé dans les messages & PDF",
		},
	]);

	// Secondary fields tucked cleanly under collapsed "+ Plus de champs"
	const PROFILE_FIELDS_META = Object.freeze([
		{
			key: "identityName",
			label: "Nom / Structure",
			placeholder: "[Votre Nom / Structure]",
			group: "identity",
			hint: "Ex. nom complet ou nom du projet",
		},
		{
			key: "identityRole",
			label: "Rôle / Titre",
			placeholder: "[Votre rôle / titre]",
			group: "identity",
			hint: "Ex. Fondatrice, Chargée d’accompagnement",
		},
		{
			key: "cityCcIs",
			label: "Ville / CCIS cible",
			placeholder: "[Ville / CCIS cible]",
			group: "identity",
			hint: "Ex. Chambre de Commerce visée",
		},
		{
			key: "targetInstitution",
			label: "Institution visée",
			placeholder: "[Nom de l’institution cible]",
			group: "identity",
			hint: "CCIS, ODCO, CRI, INDH…",
		},
		{
			key: "contactPhone",
			label: "Téléphone / WhatsApp pro",
			placeholder: "[Téléphone / WhatsApp pro]",
			group: "identity",
			hint: "Affiché dans le One-Pager & Pitch",
		},
		{
			key: "contactEmail",
			label: "Email pro",
			placeholder: "[Email pro]",
			group: "identity",
			hint: "Affiché dans le One-Pager",
		},
		{
			key: "yearsExperience",
			label: "Années d’expérience",
			placeholder: "[À saisir]",
			group: "chiffres",
			hint: "Valeur réelle vérifiable uniquement",
		},
		{
			key: "projectsDelivered",
			label: "Projets / actions livrés",
			placeholder: "[À saisir]",
			group: "chiffres",
			hint: "Nombre exact ou description factuelle",
		},
		{
			key: "coopsAccompanied",
			label: "Coopératives / commerces suivis",
			placeholder: "[À saisir]",
			group: "chiffres",
			hint: "Laisser [À saisir] si encore en phase pilote",
		},
		{
			key: "whatsappResponseGain",
			label: "Temps gagné / taux réponse",
			placeholder: "[À saisir]",
			group: "chiffres",
			hint: "Résultat constaté sur le terrain",
		},
		{
			key: "pilotCohortTarget",
			label: "Taille cohorte pilote souhaitée",
			placeholder: "[À saisir]",
			group: "chiffres",
			hint: "Ex. nombre de coopératives volontaires",
		},
		{
			key: "goal30Days",
			label: "Objectif 30 jours",
			placeholder: "[À saisir]",
			group: "chiffres",
			hint: "Cible mesurable du premier mois",
		},
		{
			key: "goal90Days",
			label: "Objectif 90 jours",
			placeholder: "[À saisir]",
			group: "chiffres",
			hint: "Cible mesurable à 3 mois",
		},
		{
			key: "goal180Days",
			label: "Objectif 180 jours",
			placeholder: "[À saisir]",
			group: "chiffres",
			hint: "Cible mesurable à 6 mois",
		},
		{
			key: "pilotOffer",
			label: "Offre pilote & tarifs (indicatif)",
			placeholder:
				"Pilote 30j : 0 DH (1–5 coop.) · Pack Coopérative : 200–450 DH/mois",
			group: "chiffres",
			hint: "Grille indicative ajustable avant signature",
		},
	]);

	const SECONDARY_FIELDS_META = PROFILE_FIELDS_META.filter(function (f) {
		return f.key !== "identityName" && f.key !== "cityCcIs";
	});

	const NAV_TABS = Object.freeze([
		{ id: "home", label: "Accueil", icon: "🏠", href: "./index.html" },
		{ id: "pitch", label: "Pitch", icon: "🎤", href: "./pitch-builder.html" },
		{ id: "qa", label: "Q&A", icon: "💬", href: "./qa-simulator.html" },
		{ id: "demo", label: "Démo", icon: "🤖", href: "./moncef-demo.html" },
		{ id: "pdf", label: "PDF", icon: "📄", href: "./collab-onepager.html" },
	]);

	const SEND_PRESETS = Object.freeze({
		chiffres: {
			label: "📊 Mes chiffres",
			title: "Mise à jour de mes chiffres",
			urgency: "normale",
			agent: "pitch-architect",
		},
		rdv: {
			label: "📅 Nouveau RDV",
			title: "Nouveau rendez-vous institutionnel",
			urgency: "haute",
			agent: "institutions-strategist",
		},
		modif: {
			label: "✏️ Demande de modif",
			title: "Demande de modification",
			urgency: "normale",
			agent: "portal-comms",
		},
	});

	const subscribers = new Set();
	let toastTimer = null;
	let savedBadgeTimer = null;
	let shellMounted = false;
	let activeDrawer = null;
	let stagedFiles = [];
	let currentPresetKey = "chiffres";
	let sendMessageUserEdited = false;
	let lastTriggerEl = null;

	function safeReadJson(key, fallback) {
		try {
			const raw = window.localStorage.getItem(key);
			if (!raw) return fallback;
			const parsed = JSON.parse(raw);
			return parsed && typeof parsed === "object" ? parsed : fallback;
		} catch (_err) {
			return fallback;
		}
	}

	function safeWriteJson(key, value) {
		try {
			window.localStorage.setItem(key, JSON.stringify(value));
			return true;
		} catch (_err) {
			return false;
		}
	}

	function sanitizeEmailAddress(raw) {
		// P1-01: RFC 6068 mailto path — keep '@' strictly unencoded
		const cleaned = String(raw || "")
			.trim()
			.replace(/[^a-zA-Z0-9._+\-@,]/g, "");
		return cleaned || DEFAULT_DESK_EMAIL;
	}

	function getProfile() {
		const saved = safeReadJson(PROFILE_KEY, {});
		const merged = Object.assign({}, DEFAULT_PROFILE, saved);
		// Upgrade untouched placeholder context fields from prior schema versions
		// without overwriting any custom value already entered by the user.
		if (saved.schemaVersion !== SCHEMA_VERSION) {
			CONTEXT_UPGRADE_KEYS.forEach(function (k) {
				if (saved[k] === undefined || isPlaceholder(saved[k])) {
					merged[k] = DEFAULT_PROFILE[k];
				}
			});
			merged.schemaVersion = SCHEMA_VERSION;
		}
		if (!merged.deskEmail || !String(merged.deskEmail).trim()) {
			merged.deskEmail = DEFAULT_DESK_EMAIL;
		}
		return merged;
	}

	function saveProfile(partial) {
		const current = getProfile();
		const next = Object.assign({}, current, partial, {
			schemaVersion: SCHEMA_VERSION,
			updatedAt: new Date().toISOString(),
		});
		if (!next.deskEmail || !String(next.deskEmail).trim()) {
			next.deskEmail = DEFAULT_DESK_EMAIL;
		}
		safeWriteJson(PROFILE_KEY, next);
		notify(next);
		return next;
	}

	function resetProfile() {
		const fresh = Object.assign({}, DEFAULT_PROFILE, {
			deskEmail: DEFAULT_DESK_EMAIL,
			updatedAt: null,
		});
		try {
			window.localStorage.removeItem(PROFILE_KEY);
		} catch (_err) {
			// ignore storage access issues
		}
		notify(fresh);
		return fresh;
	}

	function notify(profile) {
		subscribers.forEach(function (fn) {
			try {
				fn(profile);
			} catch (_err) {
				// isolate subscriber errors
			}
		});
	}

	function subscribe(fn) {
		if (typeof fn !== "function") return function () {};
		subscribers.add(fn);
		return function () {
			subscribers.delete(fn);
		};
	}

	window.addEventListener("storage", function (evt) {
		if (evt.key === PROFILE_KEY) {
			notify(getProfile());
		}
	});

	function isPlaceholder(val) {
		if (val === null || val === undefined) return true;
		const s = String(val).trim();
		if (!s) return true;
		if (PLACEHOLDER_TOKENS.has(s)) return true;
		return /^\[.*\]$/.test(s);
	}

	function getCompletionStats(profile) {
		const p = profile || getProfile();
		const tracked = PROFILE_FIELDS_META.map(function (f) {
			return f.key;
		});
		const filled = tracked.filter(function (k) {
			return !isPlaceholder(p[k]);
		}).length;
		return {
			filled: filled,
			total: tracked.length,
			remaining: tracked.length - filled,
			pct: Math.round((filled / tracked.length) * 100),
		};
	}

	function getEssentialStats(profile) {
		const p = profile || getProfile();
		const filled = ESSENTIAL_FIELDS_META.filter(function (f) {
			return !isPlaceholder(p[f.key]);
		}).length;
		return {
			filled: filled,
			total: ESSENTIAL_FIELDS_META.length,
			remaining: ESSENTIAL_FIELDS_META.length - filled,
		};
	}

	function esc(str) {
		return String(str === null || str === undefined ? "" : str)
			.replace(/&/g, "&amp;")
			.replace(/</g, "&lt;")
			.replace(/>/g, "&gt;")
			.replace(/"/g, "&quot;")
			.replace(/'/g, "&#39;");
	}

	function fmtValueHtml(val, fallback) {
		const raw =
			val !== undefined && val !== null && String(val).trim() !== ""
				? String(val).trim()
				: fallback || "[À saisir]";
		if (isPlaceholder(raw)) {
			return '<span class="placeholder-chip">' + esc(raw) + "</span>";
		}
		return '<bdi dir="auto">' + esc(raw) + "</bdi>";
	}

	function fmtValuePlain(val, fallback) {
		const raw =
			val !== undefined && val !== null && String(val).trim() !== ""
				? String(val).trim()
				: fallback || "[À saisir]";
		return raw;
	}

	function getTickets() {
		const data = safeReadJson(TICKETS_KEY, []);
		if (!Array.isArray(data)) return [];
		return data.filter(function (t) {
			return t && typeof t === "object" && !Array.isArray(t);
		});
	}

	function saveTickets(list) {
		safeWriteJson(TICKETS_KEY, list);
		return list;
	}

	function addTicket(ticket) {
		const list = getTickets();
		list.unshift(ticket);
		return saveTickets(list.slice(0, 50));
	}

	function removeTicket(id) {
		const list = getTickets().filter(function (t) {
			return t.id !== id;
		});
		return saveTickets(list);
	}

	function clearTickets() {
		return saveTickets([]);
	}

	function getQaProgress() {
		const data = safeReadJson(QA_STATE_KEY, {});
		return data && typeof data === "object" && !Array.isArray(data) ? data : {};
	}

	function saveQaProgress(progress) {
		safeWriteJson(QA_STATE_KEY, progress);
		return progress;
	}

	function showToast(msg) {
		let el = document.getElementById("atlas-toast");
		if (!el) {
			el = document.createElement("div");
			el.id = "atlas-toast";
			el.className = "toast no-print";
			el.setAttribute("role", "status");
			el.setAttribute("aria-live", "polite");
			document.body.appendChild(el);
		}
		el.textContent = msg;
		el.classList.add("is-open");
		if (toastTimer) clearTimeout(toastTimer);
		toastTimer = setTimeout(function () {
			el.classList.remove("is-open");
		}, 2400);
	}

	function copyText(text, successMsg) {
		const okMsg = successMsg || "Copié ✓";
		if (navigator.clipboard && window.isSecureContext) {
			navigator.clipboard
				.writeText(text)
				.then(function () {
					showToast(okMsg);
				})
				.catch(function () {
					fallbackCopy(text, okMsg);
				});
		} else {
			fallbackCopy(text, okMsg);
		}
	}

	function fallbackCopy(text, okMsg) {
		const ta = document.createElement("textarea");
		ta.value = text;
		ta.setAttribute("readonly", "");
		ta.style.position = "fixed";
		ta.style.top = "-9999px";
		document.body.appendChild(ta);
		ta.select();
		let ok = false;
		try {
			ok = document.execCommand("copy");
		} catch (_err) {
			ok = false;
		}
		document.body.removeChild(ta);
		showToast(ok ? okMsg : "Sélectionnez le texte manuellement pour copier");
	}

	function downloadJson(filename, payload) {
		const blob = new Blob([JSON.stringify(payload, null, 2)], {
			type: "application/json;charset=utf-8",
		});
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = filename;
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
		setTimeout(function () {
			URL.revokeObjectURL(url);
		}, 1000);
	}

	function formatBytes(bytes) {
		if (!Number.isFinite(bytes) || bytes <= 0) return "0 o";
		if (bytes < 1024) return bytes + " o";
		if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " Ko";
		return (bytes / (1024 * 1024)).toFixed(2) + " Mo";
	}

	function formatUpdatedAt(iso) {
		if (!iso) return "En attente de vos infos";
		try {
			const d = new Date(iso);
			return (
				"Enregistré ✓ · " +
				d.toLocaleTimeString("fr-FR", {
					hour: "2-digit",
					minute: "2-digit",
				})
			);
		} catch (_err) {
			return "Enregistré ✓";
		}
	}

	function buildMailtoUrl(toRaw, subjectRaw, bodyRaw) {
		const to = sanitizeEmailAddress(toRaw);
		const subject = encodeURIComponent(subjectRaw || "[Atlas Coops]");
		const body = encodeURIComponent(bodyRaw || "");
		return "mailto:" + to + "?subject=" + subject + "&body=" + body;
	}

	function buildWhatsAppUrl(phoneRaw, textRaw) {
		const phone = String(phoneRaw || "").replace(/[^0-9]/g, "");
		const text = encodeURIComponent(textRaw || "");
		return phone
			? "https://wa.me/" + phone + "?text=" + text
			: "https://wa.me/?text=" + text;
	}

	function buildPresetMessage(presetKey, profile) {
		const p = profile || getProfile();
		const name = fmtValuePlain(p.identityName, "[Votre Nom / Structure]");
		const city = fmtValuePlain(p.cityCcIs, "Errachidia");
		const keyNums = fmtValuePlain(p.keyNumbers, "[À saisir]");
		const rdv = fmtValuePlain(p.meetingDate, "2026-12-29");

		if (presetKey === "rdv") {
			return [
				"Salam, nouveau RDV à préparer :",
				"Structure : " + name,
				"Ville / Chambre : " + city,
				"Date du RDV : " + rdv,
				"Besoin : adapter le Pitch et la démo Moncef pour ce rendez-vous.",
			].join("\n");
		}
		if (presetKey === "modif") {
			return [
				"Salam, petite modification demandée sur mon portail :",
				"Structure : " + name,
				"Ville / Chambre : " + city,
				"Ce qu’il faut changer : ",
			].join("\n");
		}
		return [
			"Salam, voici mes chiffres réels pour mettre à jour mon Pitch & PDF :",
			"Structure : " + name,
			"Ville / Chambre : " + city,
			"Chiffres clés : " + keyNums,
			"Date du RDV : " + rdv,
		].join("\n");
	}

	function flashSavedBadge() {
		const badge = document.getElementById("atlas-edit-saved-badge");
		if (!badge) return;
		badge.textContent = "Enregistré ✓";
		badge.classList.add("is-saved");
		if (savedBadgeTimer) clearTimeout(savedBadgeTimer);
		savedBadgeTimer = setTimeout(function () {
			badge.classList.remove("is-saved");
		}, 1800);
	}

	function syncDrawerFields(profile) {
		const active = document.activeElement;
		document
			.querySelectorAll("[data-drawer-profile-key]")
			.forEach(function (inp) {
				if (inp === active) return;
				const k = inp.getAttribute("data-drawer-profile-key");
				const val = profile[k] || "";
				inp.value = isPlaceholder(val) ? "" : val;
			});

		const emailInp = document.getElementById("atlas-send-desk-email");
		if (emailInp && active !== emailInp) {
			emailInp.value = sanitizeEmailAddress(profile.deskEmail);
		}
		const waInp = document.getElementById("atlas-send-desk-wa");
		if (waInp && active !== waInp) {
			waInp.value = profile.deskWhatsApp || "";
		}
		const destLabel = document.getElementById("atlas-send-dest-label");
		if (destLabel) {
			destLabel.textContent = sanitizeEmailAddress(profile.deskEmail);
		}
		const savedBadge = document.getElementById("atlas-edit-saved-badge");
		if (savedBadge) {
			savedBadge.textContent = profile.updatedAt
				? "Enregistré ✓"
				: "Auto-save actif";
		}
	}

	function renderDrawerFileChips() {
		const wrap = document.getElementById("atlas-send-file-chips");
		if (!wrap) return;
		if (stagedFiles.length === 0) {
			wrap.innerHTML = "";
			return;
		}
		wrap.innerHTML = stagedFiles
			.map(function (f, idx) {
				return (
					'<span class="file-chip">' +
					'<bdi dir="auto">' +
					esc(f.name) +
					"</bdi>" +
					'<span class="num">(' +
					esc(formatBytes(f.size)) +
					")</span>" +
					'<button type="button" data-atlas-remove-file="' +
					idx +
					'" aria-label="Retirer ' +
					esc(f.name) +
					'">×</button>' +
					"</span>"
				);
			})
			.join("");
		wrap
			.querySelectorAll("button[data-atlas-remove-file]")
			.forEach(function (btn) {
				btn.addEventListener("click", function () {
					stagedFiles.splice(
						Number(btn.getAttribute("data-atlas-remove-file")),
						1,
					);
					renderDrawerFileChips();
				});
			});
	}

	function renderDrawerHistory() {
		const listEl = document.getElementById("atlas-send-history-list");
		const countEl = document.getElementById("atlas-send-history-count");
		if (!listEl || !countEl) return;
		const list = getTickets();
		countEl.textContent = String(list.length);
		if (list.length === 0) {
			listEl.innerHTML =
				'<div class="empty-state">Aucun envoi enregistré localement pour l’instant.</div>';
			return;
		}
		listEl.innerHTML = list
			.slice(0, 12)
			.map(function (t) {
				const dt = t.created_at
					? new Date(t.created_at).toLocaleString("fr-FR", {
							dateStyle: "short",
							timeStyle: "short",
						})
					: "";
				return (
					'<article class="ticket-item">' +
					'<div class="ticket-top">' +
					'<div class="ticket-title"><bdi dir="auto">' +
					esc(t.title || "Demande") +
					"</bdi></div>" +
					'<span class="badge badge-atlas">' +
					esc(t.channel || "local") +
					"</span>" +
					"</div>" +
					'<div class="ticket-meta"><span class="num">' +
					esc(dt) +
					"</span></div>" +
					(t.notes
						? '<p style="margin:0; font-size:0.8rem; color:var(--ink-soft);"><bdi dir="auto">' +
							esc(String(t.notes).slice(0, 140)) +
							(String(t.notes).length > 140 ? "…" : "") +
							"</bdi></p>"
						: "") +
					'<div class="ticket-actions">' +
					'<button type="button" class="btn btn-sm" data-atlas-copy-tk="' +
					esc(t.id) +
					'">Copier</button>' +
					'<button type="button" class="btn btn-sm" data-atlas-dl-tk="' +
					esc(t.id) +
					'">Télécharger le récapitulatif</button>' +
					'<button type="button" class="btn btn-sm btn-ghost text-danger" data-atlas-del-tk="' +
					esc(t.id) +
					'">Supprimer</button>' +
					"</div>" +
					"</article>"
				);
			})
			.join("");

		listEl
			.querySelectorAll("button[data-atlas-copy-tk]")
			.forEach(function (btn) {
				btn.addEventListener("click", function () {
					const t = getTickets().find(function (x) {
						return x.id === btn.getAttribute("data-atlas-copy-tk");
					});
					if (t) copyText(t.notes || t.title || "", "Message copié ✓");
				});
			});
		listEl.querySelectorAll("button[data-atlas-dl-tk]").forEach(function (btn) {
			btn.addEventListener("click", function () {
				const t = getTickets().find(function (x) {
					return x.id === btn.getAttribute("data-atlas-dl-tk");
				});
				if (t) downloadJson("atlas-ticket-" + t.id + ".json", t);
			});
		});
		listEl
			.querySelectorAll("button[data-atlas-del-tk]")
			.forEach(function (btn) {
				btn.addEventListener("click", function () {
					removeTicket(btn.getAttribute("data-atlas-del-tk"));
					renderDrawerHistory();
					showToast("Demande supprimée");
				});
			});
	}

	function collectSendPayload(channel) {
		const p = getProfile();
		const preset = SEND_PRESETS[currentPresetKey] || SEND_PRESETS.chiffres;
		const msgEl = document.getElementById("atlas-send-message");
		const rawBody =
			msgEl && msgEl.value.trim()
				? msgEl.value.trim()
				: buildPresetMessage(currentPresetKey, p);
		const fileLines = stagedFiles.map(function (f) {
			return "- " + f.name + " (" + formatBytes(f.size) + ")";
		});
		const fullBody =
			fileLines.length > 0
				? rawBody + "\n\nPièces jointes à joindre :\n" + fileLines.join("\n")
				: rawBody;
		const ticket = {
			schema_version: "1.0.0",
			id: "tkt_" + Date.now().toString(36),
			created_at: new Date().toISOString(),
			company: "atlas-coops-moncef",
			channel: channel || "local",
			title: preset.title,
			target_agent: preset.agent,
			urgency: preset.urgency,
			notes: fullBody,
			attachments_metadata: stagedFiles.slice(),
			profile_snapshot: {
				identityName: p.identityName,
				cityCcIs: p.cityCcIs,
				keyNumbers: p.keyNumbers,
				meetingDate: p.meetingDate,
				deskEmail: sanitizeEmailAddress(p.deskEmail),
				completion: getCompletionStats(p),
			},
		};
		return {
			ticket: ticket,
			subject:
				"[Atlas Coops] " +
				preset.title +
				(isPlaceholder(p.identityName) ? "" : " — " + p.identityName),
			body: fullBody,
			profile: p,
		};
	}

	function closeDrawers() {
		activeDrawer = null;
		const backdrop = document.getElementById("atlas-drawer-backdrop");
		const editDrawer = document.getElementById("atlas-edit-drawer");
		const sendDrawer = document.getElementById("atlas-send-drawer");
		if (backdrop) backdrop.classList.remove("is-open");
		if (editDrawer) editDrawer.classList.remove("is-open");
		if (sendDrawer) sendDrawer.classList.remove("is-open");
		document.body.classList.remove("drawer-open");
		if (lastTriggerEl && typeof lastTriggerEl.focus === "function") {
			lastTriggerEl.focus();
			lastTriggerEl = null;
		}
	}

	function openEditDrawer(triggerEl) {
		mountShell();
		if (activeDrawer === "edit") {
			closeDrawers();
			return;
		}
		lastTriggerEl = triggerEl || document.activeElement;
		syncDrawerFields(getProfile());
		activeDrawer = "edit";
		document.getElementById("atlas-send-drawer").classList.remove("is-open");
		document.getElementById("atlas-drawer-backdrop").classList.add("is-open");
		document.getElementById("atlas-edit-drawer").classList.add("is-open");
		document.body.classList.add("drawer-open");
		const first = document.getElementById("atlas-qe-identityName");
		if (first) {
			setTimeout(function () {
				first.focus();
			}, 40);
		}
	}

	function applySendPreset(presetKey) {
		currentPresetKey = SEND_PRESETS[presetKey] ? presetKey : "chiffres";
		document.querySelectorAll("[data-atlas-preset]").forEach(function (btn) {
			btn.classList.toggle(
				"is-active",
				btn.getAttribute("data-atlas-preset") === currentPresetKey,
			);
		});
		const msgEl = document.getElementById("atlas-send-message");
		if (msgEl) {
			msgEl.value = buildPresetMessage(currentPresetKey, getProfile());
		}
		sendMessageUserEdited = false;
	}

	function openSendDrawer(presetKey, triggerEl) {
		mountShell();
		if (activeDrawer === "send" && !presetKey) {
			closeDrawers();
			return;
		}
		lastTriggerEl = triggerEl || document.activeElement;
		syncDrawerFields(getProfile());
		renderDrawerHistory();
		if (
			presetKey ||
			!sendMessageUserEdited ||
			!document.getElementById("atlas-send-message").value.trim()
		) {
			applySendPreset(presetKey || currentPresetKey);
		}
		activeDrawer = "send";
		document.getElementById("atlas-edit-drawer").classList.remove("is-open");
		document.getElementById("atlas-drawer-backdrop").classList.add("is-open");
		document.getElementById("atlas-send-drawer").classList.add("is-open");
		document.body.classList.add("drawer-open");
	}

	function detectActiveTabId() {
		const path = (window.location.pathname || "").toLowerCase();
		if (path.includes("pitch-builder")) return "pitch";
		if (path.includes("qa-simulator")) return "qa";
		if (path.includes("moncef-demo")) return "demo";
		if (path.includes("collab-onepager")) return "pdf";
		return "home";
	}

	function mountShell(options) {
		if (shellMounted) return;
		shellMounted = true;
		const activeTab = (options && options.activeTab) || detectActiveTabId();

		// 1. Persistent Mobile Bottom Thumb Bar (5 crisp 1-tap tabs)
		const nav = document.createElement("nav");
		nav.id = "atlas-bottom-bar";
		nav.className = "bottom-thumb-bar no-print";
		nav.setAttribute("aria-label", "Navigation rapide mobile");
		nav.innerHTML = NAV_TABS.map(function (tab) {
			const isActive = tab.id === activeTab;
			return (
				'<a href="' +
				tab.href +
				'" class="thumb-tab' +
				(isActive ? " is-active" : "") +
				'"' +
				(isActive ? ' aria-current="page"' : "") +
				">" +
				'<span class="thumb-tab-icon" aria-hidden="true">' +
				tab.icon +
				"</span>" +
				'<span class="thumb-tab-label">' +
				esc(tab.label) +
				"</span>" +
				"</a>"
			);
		}).join("");
		document.body.appendChild(nav);

		// 2. Backdrop
		const backdrop = document.createElement("div");
		backdrop.id = "atlas-drawer-backdrop";
		backdrop.className = "drawer-backdrop no-print";
		backdrop.addEventListener("click", closeDrawers);
		document.body.appendChild(backdrop);

		// 3. Shared 1-Tap Quick-Edit Drawer ("Mes Infos — 30 sec")
		const essentialHtml = ESSENTIAL_FIELDS_META.map(function (f) {
			return (
				'<div class="field">' +
				'<label for="atlas-qe-' +
				esc(f.key) +
				'">' +
				esc(f.label) +
				"</label>" +
				'<input type="text" id="atlas-qe-' +
				esc(f.key) +
				'" data-drawer-profile-key="' +
				esc(f.key) +
				'" placeholder="' +
				esc(f.placeholder) +
				'" />' +
				"</div>"
			);
		}).join("");

		const secondaryHtml = SECONDARY_FIELDS_META.map(function (f) {
			return (
				'<div class="field">' +
				'<label for="atlas-qe-' +
				esc(f.key) +
				'">' +
				esc(f.label) +
				"</label>" +
				'<input type="text" id="atlas-qe-' +
				esc(f.key) +
				'" data-drawer-profile-key="' +
				esc(f.key) +
				'" placeholder="' +
				esc(f.placeholder) +
				'" />' +
				"</div>"
			);
		}).join("");

		const editDrawer = document.createElement("aside");
		editDrawer.id = "atlas-edit-drawer";
		editDrawer.className = "sheet-drawer no-print";
		editDrawer.setAttribute("role", "dialog");
		editDrawer.setAttribute("aria-modal", "true");
		editDrawer.setAttribute("aria-labelledby", "atlas-edit-drawer-title");
		editDrawer.innerHTML =
			'<div class="sheet-handle" aria-hidden="true"></div>' +
			'<div class="sheet-head">' +
			"<div>" +
			'<h2 id="atlas-edit-drawer-title" class="sheet-title">Mes Infos — 30 sec</h2>' +
			'<div class="sheet-sub">Sync instantanée sur Pitch, Q&amp;A et PDF</div>' +
			"</div>" +
			'<div class="sheet-head-actions">' +
			'<span id="atlas-edit-saved-badge" class="saved-badge">Auto-save actif</span>' +
			'<button type="button" class="btn-icon-close" data-atlas-close-drawer aria-label="Fermer">✕</button>' +
			"</div>" +
			"</div>" +
			'<div class="sheet-body stack-md">' +
			'<div class="stack-sm">' +
			essentialHtml +
			"</div>" +
			'<details class="clean-details">' +
			"<summary>+ Plus de champs (rôle, objectifs 30/90/180j, contact)</summary>" +
			'<div class="stack-sm" style="margin-top:0.85rem;">' +
			secondaryHtml +
			'<button type="button" class="btn btn-sm btn-ghost text-danger" id="atlas-drawer-reset-btn" style="align-self:flex-start; margin-top:0.25rem;">Réinitialiser tout vers [À saisir]</button>' +
			"</div>" +
			"</details>" +
			"</div>" +
			'<div class="sheet-foot">' +
			'<button type="button" class="btn btn-primary btn-lg" style="flex:1;" data-atlas-close-drawer>C’est bon, retour</button>' +
			'<button type="button" class="btn btn-cobalt btn-lg" id="atlas-edit-to-send">⚡ Envoyer</button>' +
			"</div>";
		document.body.appendChild(editDrawer);

		// 4. Shared 1-Tap Send Drawer ("Envoyer en 1 clic")
		const presetChipsHtml = Object.keys(SEND_PRESETS)
			.map(function (k) {
				const pr = SEND_PRESETS[k];
				return (
					'<button type="button" class="preset-chip' +
					(k === currentPresetKey ? " is-active" : "") +
					'" data-atlas-preset="' +
					esc(k) +
					'">' +
					esc(pr.label) +
					"</button>"
				);
			})
			.join("");

		const sendDrawer = document.createElement("aside");
		sendDrawer.id = "atlas-send-drawer";
		sendDrawer.className = "sheet-drawer no-print";
		sendDrawer.setAttribute("role", "dialog");
		sendDrawer.setAttribute("aria-modal", "true");
		sendDrawer.setAttribute("aria-labelledby", "atlas-send-drawer-title");
		sendDrawer.innerHTML =
			'<div class="sheet-handle" aria-hidden="true"></div>' +
			'<div class="sheet-head">' +
			"<div>" +
			'<h2 id="atlas-send-drawer-title" class="sheet-title">Envoyer en 1 clic</h2>' +
			'<div class="sheet-sub">Email pré-rempli → <strong id="atlas-send-dest-label">' +
			esc(DEFAULT_DESK_EMAIL) +
			"</strong></div>" +
			"</div>" +
			'<button type="button" class="btn-icon-close" data-atlas-close-drawer aria-label="Fermer">✕</button>' +
			"</div>" +
			'<div class="sheet-body stack-md">' +
			'<div class="preset-chip-row" role="group" aria-label="Modèles rapides">' +
			presetChipsHtml +
			"</div>" +
			'<div class="field">' +
			'<label for="atlas-send-message">Votre message (modifiable)</label>' +
			'<textarea id="atlas-send-message" rows="5" placeholder="Écrivez ou choisissez un bouton ci-dessus…"></textarea>' +
			"</div>" +
			'<div class="giant-send-grid">' +
			'<button type="button" class="btn btn-whatsapp btn-lg" id="atlas-btn-send-wa">🟢 Envoyer par WhatsApp</button>' +
			'<button type="button" class="btn btn-primary btn-lg" id="atlas-btn-send-email">✉️ Envoyer par Email</button>' +
			"</div>" +
			'<button type="button" class="btn btn-lg" id="atlas-btn-copy-msg" style="width:100%;">📋 Copier le texte</button>' +
			'<details class="clean-details">' +
			"<summary>📎 Ajouter un fichier ou voir options</summary>" +
			'<div class="stack-sm" style="margin-top:0.75rem;">' +
			'<div class="field">' +
			'<label for="atlas-send-files">Pièces jointes (à attacher dans Email/WhatsApp)</label>' +
			'<input type="file" id="atlas-send-files" multiple />' +
			'<div id="atlas-send-file-chips" class="file-chips"></div>' +
			"</div>" +
			'<div class="grid-2">' +
			'<div class="field">' +
			'<label for="atlas-send-desk-email">Email destinataire</label>' +
			'<input type="email" id="atlas-send-desk-email" placeholder="selibrah13@gmail.com" />' +
			"</div>" +
			'<div class="field">' +
			'<label for="atlas-send-desk-wa">WhatsApp destinataire (opt.)</label>' +
			'<input type="tel" id="atlas-send-desk-wa" placeholder="Ex. 2126XXXXXXXX" />' +
			"</div>" +
			"</div>" +
			'<button type="button" class="btn btn-sm" id="atlas-btn-export-json">Télécharger le récapitulatif</button>' +
			"</div>" +
			"</details>" +
			'<details class="clean-details" id="atlas-send-history-details">' +
			'<summary>Historique local (<span id="atlas-send-history-count">0</span>)</summary>' +
			'<div class="stack-sm" style="margin-top:0.7rem;">' +
			'<div id="atlas-send-history-list" class="stack-sm"></div>' +
			'<button type="button" class="btn btn-sm btn-ghost text-danger" id="atlas-btn-clear-history" style="align-self:flex-start;">Vider l’historique</button>' +
			"</div>" +
			"</details>" +
			"</div>";
		document.body.appendChild(sendDrawer);

		// Bind drawer close buttons & Escape key
		document
			.querySelectorAll("[data-atlas-close-drawer]")
			.forEach(function (btn) {
				btn.addEventListener("click", closeDrawers);
			});
		document.addEventListener("keydown", function (e) {
			if (e.key === "Escape" && activeDrawer) {
				closeDrawers();
			}
		});

		// Bind quick-edit auto-save
		editDrawer
			.querySelectorAll("input[data-drawer-profile-key]")
			.forEach(function (inp) {
				inp.addEventListener("input", function () {
					const k = inp.getAttribute("data-drawer-profile-key");
					const val = inp.value.trim();
					const patch = {};
					patch[k] = val === "" ? DEFAULT_PROFILE[k] : val;
					saveProfile(patch);
					flashSavedBadge();
				});
			});

		document
			.getElementById("atlas-drawer-reset-btn")
			.addEventListener("click", function () {
				if (
					!window.confirm(
						"Réinitialiser vos infos et chiffres vers [À saisir] ?",
					)
				) {
					return;
				}
				resetProfile();
				syncDrawerFields(getProfile());
				showToast("Infos réinitialisées");
			});

		document
			.getElementById("atlas-edit-to-send")
			.addEventListener("click", function () {
				openSendDrawer("chiffres");
			});

		// Bind send drawer presets & manual edit tracking
		sendDrawer.querySelectorAll("[data-atlas-preset]").forEach(function (btn) {
			btn.addEventListener("click", function () {
				applySendPreset(btn.getAttribute("data-atlas-preset"));
			});
		});

		document
			.getElementById("atlas-send-message")
			.addEventListener("input", function () {
				sendMessageUserEdited = true;
			});

		document
			.getElementById("atlas-send-files")
			.addEventListener("change", function (e) {
				Array.from(e.target.files || []).forEach(function (f) {
					stagedFiles.push({
						name: f.name,
						type: f.type || "application/octet-stream",
						size: f.size,
						lastModified: f.lastModified
							? new Date(f.lastModified).toISOString()
							: null,
					});
				});
				e.target.value = "";
				renderDrawerFileChips();
			});

		document
			.getElementById("atlas-send-desk-email")
			.addEventListener("input", function (e) {
				saveProfile({ deskEmail: sanitizeEmailAddress(e.target.value) });
			});

		document
			.getElementById("atlas-send-desk-wa")
			.addEventListener("input", function (e) {
				saveProfile({ deskWhatsApp: e.target.value.replace(/[^0-9+]/g, "") });
			});

		document
			.getElementById("atlas-btn-send-wa")
			.addEventListener("click", function () {
				const payload = collectSendPayload("WhatsApp");
				addTicket(payload.ticket);
				renderDrawerHistory();
				const url = buildWhatsAppUrl(
					payload.profile.deskWhatsApp,
					payload.body,
				);
				window.open(url, "_blank", "noopener,noreferrer");
				showToast("WhatsApp ouvert — vérifiez & envoyez ✓");
			});

		document
			.getElementById("atlas-btn-send-email")
			.addEventListener("click", function () {
				const payload = collectSendPayload("Email");
				addTicket(payload.ticket);
				renderDrawerHistory();
				const url = buildMailtoUrl(
					payload.profile.deskEmail,
					payload.subject,
					payload.body,
				);
				window.location.href = url;
				showToast(
					"Email prêt vers " + sanitizeEmailAddress(payload.profile.deskEmail),
				);
			});

		document
			.getElementById("atlas-btn-copy-msg")
			.addEventListener("click", function () {
				const payload = collectSendPayload("Copié");
				copyText(payload.body, "Texte copié ✓");
			});

		document
			.getElementById("atlas-btn-export-json")
			.addEventListener("click", function () {
				const payload = collectSendPayload("Récapitulatif");
				downloadJson(
					"atlas-ticket-" + payload.ticket.id + ".json",
					payload.ticket,
				);
				showToast("Récapitulatif téléchargé");
			});

		document
			.getElementById("atlas-btn-clear-history")
			.addEventListener("click", function () {
				if (getTickets().length === 0) return;
				if (!window.confirm("Vider tout l’historique local ?")) return;
				clearTickets();
				renderDrawerHistory();
				showToast("Historique vidé");
			});

		// Bind global declarative trigger buttons across any page
		document.addEventListener("click", function (e) {
			const editBtn = e.target.closest("[data-open-edit-drawer]");
			if (editBtn) {
				e.preventDefault();
				openEditDrawer(editBtn);
				return;
			}
			const sendBtn = e.target.closest("[data-open-send-drawer]");
			if (sendBtn) {
				e.preventDefault();
				openSendDrawer(
					sendBtn.getAttribute("data-send-preset") || null,
					sendBtn,
				);
			}
		});

		syncDrawerFields(getProfile());
		renderDrawerHistory();
		subscribe(syncDrawerFields);
	}

	window.AtlasStore = {
		PROFILE_KEY: PROFILE_KEY,
		TICKETS_KEY: TICKETS_KEY,
		QA_STATE_KEY: QA_STATE_KEY,
		DEFAULT_DESK_EMAIL: DEFAULT_DESK_EMAIL,
		DEFAULT_PROFILE: DEFAULT_PROFILE,
		AGENTS_MANIFEST: AGENTS_MANIFEST,
		ESSENTIAL_FIELDS_META: ESSENTIAL_FIELDS_META,
		SECONDARY_FIELDS_META: SECONDARY_FIELDS_META,
		PROFILE_FIELDS_META: PROFILE_FIELDS_META,
		getProfile: getProfile,
		saveProfile: saveProfile,
		resetProfile: resetProfile,
		subscribe: subscribe,
		isPlaceholder: isPlaceholder,
		getCompletionStats: getCompletionStats,
		getEssentialStats: getEssentialStats,
		esc: esc,
		fmtValueHtml: fmtValueHtml,
		fmtValuePlain: fmtValuePlain,
		sanitizeEmailAddress: sanitizeEmailAddress,
		buildMailtoUrl: buildMailtoUrl,
		buildWhatsAppUrl: buildWhatsAppUrl,
		getTickets: getTickets,
		addTicket: addTicket,
		removeTicket: removeTicket,
		clearTickets: clearTickets,
		getQaProgress: getQaProgress,
		saveQaProgress: saveQaProgress,
		showToast: showToast,
		copyText: copyText,
		downloadJson: downloadJson,
		formatBytes: formatBytes,
		formatUpdatedAt: formatUpdatedAt,
		mountShell: mountShell,
		openEditDrawer: openEditDrawer,
		openSendDrawer: openSendDrawer,
		closeDrawers: closeDrawers,
	};
})();
