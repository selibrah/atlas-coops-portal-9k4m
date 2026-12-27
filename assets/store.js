/* ==========================================================================
   Atlas Coops & Moncef Desk — Unified Client Store (localStorage Sync)
   Storage key: atlas_coops_profile_v1 (identity + les chiffres synced live)
   ZERO fabricated client metrics: every client field defaults to placeholder.
   ========================================================================== */

(function () {
	"use strict";

	const PROFILE_KEY = "atlas_coops_profile_v1";
	const TICKETS_KEY = "atlas_coops_tickets_v1";
	const QA_STATE_KEY = "atlas_coops_qa_v1";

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
		schemaVersion: "1.0.0",
		identityName: "[Votre Nom / Structure]",
		identityRole: "[Votre rôle / titre]",
		cityCcIs: "[Ville / CCIS cible]",
		targetInstitution: "[Nom de l’institution cible]",
		contactPhone: "[Téléphone / WhatsApp pro]",
		contactEmail: "[Email pro]",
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
		deskEmail: "",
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
				"Script oral 3 min & 7 min (FR + Darija)",
				"Simulateur Q&A institutionnel (14 objections)",
				"Accroche Collab « Win-Win » pour débloquer l’annuaire des coopératives",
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
				"Cadre des partenariats Gagnant-Gagnant avec les Chambres de Commerce (CCIS), CRI, ODCO et INDH : impact mesurable, budget zéro pour l’institution, conformité Loi 09-08 (CNDP), et rapport d’impact co-brandé.",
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
			badge: "WhatsApp AI · Pocket",
			focus:
				"Adapte le système réel Moncef (déployé pour Jazolino Do Brazil sur Samsung S20 FE + Pocket AI Gemini 4 Hydrogen) aux besoins des coopératives marocaines : vente 24/7 en Darija/FR/EN, persona sur mesure par coopérative, dashboard support équipe.",
			deliverables: [
				"Fiche produit & démo interactive Moncef pour coopératives",
				"Clonage démo catalogue coopérative en 3 minutes",
				"Architecture zéro-coût API + autonomie batterie/4G",
			],
			toolHref: "./moncef-demo.html",
			toolLabel: "Ouvrir Démo Moncef",
		},
		{
			id: "portal-comms",
			name: "Portal & Comms Agent",
			name_fr: "Agent Portail Client & Communications",
			name_ar: "وكيل البوابة والتواصل",
			badge: "Portal · Email Ops",
			focus:
				"Héberge et met à jour le Portail Client mobile-friendly + 4 outils HTML interactifs, réceptionne les tâches/fichiers envoyés via « Send to Company », et pilote les envois emails validés.",
			deliverables: [
				"Portail Web hébergé HTTPS mobile-friendly",
				"Boîte de réception Send to Company (briefs, chiffres, PDFs)",
				"Envois test & campagnes institutionnelles validées",
			],
			toolHref: "./collab-onepager.html",
			toolLabel: "Ouvrir One-Pager PDF",
		},
	]);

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
	]);

	const subscribers = new Set();
	let toastTimer = null;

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

	function getProfile() {
		const saved = safeReadJson(PROFILE_KEY, {});
		return Object.assign({}, DEFAULT_PROFILE, saved);
	}

	function saveProfile(partial) {
		const current = getProfile();
		const next = Object.assign({}, current, partial, {
			schemaVersion: "1.0.0",
			updatedAt: new Date().toISOString(),
		});
		safeWriteJson(PROFILE_KEY, next);
		notify(next);
		return next;
	}

	function resetProfile() {
		const fresh = Object.assign({}, DEFAULT_PROFILE, { updatedAt: null });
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
		return Array.isArray(data) ? data : [];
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
		return data && typeof data === "object" ? data : {};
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
		}, 2600);
	}

	function copyText(text, successMsg) {
		const okMsg = successMsg || "Copié dans le presse-papiers";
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
		if (!iso) return "Modèle par défaut (aucune modification locale)";
		try {
			const d = new Date(iso);
			return (
				"Synchronisé · " +
				d.toLocaleTimeString("fr-FR", {
					hour: "2-digit",
					minute: "2-digit",
					second: "2-digit",
				})
			);
		} catch (_err) {
			return "Synchronisé localement";
		}
	}

	window.AtlasStore = {
		PROFILE_KEY: PROFILE_KEY,
		TICKETS_KEY: TICKETS_KEY,
		QA_STATE_KEY: QA_STATE_KEY,
		DEFAULT_PROFILE: DEFAULT_PROFILE,
		AGENTS_MANIFEST: AGENTS_MANIFEST,
		PROFILE_FIELDS_META: PROFILE_FIELDS_META,
		getProfile: getProfile,
		saveProfile: saveProfile,
		resetProfile: resetProfile,
		subscribe: subscribe,
		isPlaceholder: isPlaceholder,
		getCompletionStats: getCompletionStats,
		esc: esc,
		fmtValueHtml: fmtValueHtml,
		fmtValuePlain: fmtValuePlain,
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
	};
})();
