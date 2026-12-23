import { useState, useEffect, useMemo } from "react";
import {
  useLoaderData,
  useActionData,
  useSubmit,
  useNavigation,
} from "react-router";
import {
  Page,
  Layout,
  Card,
  Tabs,
  BlockStack,
  InlineStack,
  InlineGrid,
  Text,
  TextField,
  Select,
  Checkbox,
  Banner,
  Divider,
  Box,
  Badge,
  Button,
  ButtonGroup,
} from "@shopify/polaris";
import { authenticate } from "../shopify.server";

const ALLOWED_TEMPLATES = [
  "split_studio",
  "luxe_brand_hub",
  "spotlight_promo",
  "modern_trust_grid",
  "minimal_wordmark",
];

const TEMPLATE_OPTIONS = [
  {
    id: "split_studio",
    name: "Bento Trust + Signup",
    tag: "Enhancer",
    desc: "Newsletter card on the left paired with a 2×2 trust badge Bento grid.",
  },
  {
    id: "luxe_brand_hub",
    name: "Editorial Full Footer",
    tag: "Full Footer",
    desc: "Brand + inline signup bar, 3 columns (mobile accordions), payments & top button.",
  },
  {
    id: "spotlight_promo",
    name: "Promo CTA + Trust Strip",
    tag: "Enhancer",
    desc: "High-contrast callout strip above 4 horizontal guarantee cards & payments.",
  },
  {
    id: "modern_trust_grid",
    name: "Trust Deck + Support Desk",
    tag: "Enhancer",
    desc: "Elevated trust cards paired with a dedicated support card & social links.",
  },
  {
    id: "minimal_wordmark",
    name: "Giant Wordmark Footer",
    tag: "Full Footer",
    desc: "Horizontal links, bold responsive brand wordmark, socials, payments & copyright.",
  },
];

const COLOR_PRESETS = [
  {
    id: "obsidian",
    label: "Obsidian",
    colors: {
      bgColor: "#0b0f19",
      textColor: "#f8fafc",
      mutedColor: "#94a3b8",
      accentColor: "#ffffff",
      accentText: "#0b0f19",
      borderColor: "#1e293b",
    },
  },
  {
    id: "porcelain",
    label: "Porcelain",
    colors: {
      bgColor: "#f6f7f9",
      textColor: "#0f172a",
      mutedColor: "#475569",
      accentColor: "#0f172a",
      accentText: "#ffffff",
      borderColor: "#dfe3ea",
    },
  },
  {
    id: "linen",
    label: "Warm Linen",
    colors: {
      bgColor: "#f4efe6",
      textColor: "#26211c",
      mutedColor: "#63594f",
      accentColor: "#26211c",
      accentText: "#faf7f2",
      borderColor: "#e2d9cb",
    },
  },
  {
    id: "indigo",
    label: "Midnight Indigo",
    colors: {
      bgColor: "#121a3a",
      textColor: "#f8fafc",
      mutedColor: "#b4c2e5",
      accentColor: "#f59e0b",
      accentText: "#111827",
      borderColor: "#23305e",
    },
  },
  {
    id: "forest",
    label: "Forest Sage",
    colors: {
      bgColor: "#132a23",
      textColor: "#f3f7f5",
      mutedColor: "#a7c2b7",
      accentColor: "#e6dcc8",
      accentText: "#132a23",
      borderColor: "#214237",
    },
  },
  {
    id: "espresso",
    label: "Espresso",
    colors: {
      bgColor: "#1e1714",
      textColor: "#faf5f0",
      mutedColor: "#c1b0a3",
      accentColor: "#e7c9a9",
      accentText: "#1e1714",
      borderColor: "#362b25",
    },
  },
];

const ICON_OPTIONS = [
  { label: "Shield (Security)", value: "shield" },
  { label: "Truck (Delivery)", value: "truck" },
  { label: "Refresh (Returns)", value: "refresh" },
  { label: "Chat (Support)", value: "chat" },
  { label: "Lock (Checkout)", value: "lock" },
  { label: "Star (Craft)", value: "star" },
];

const INITIAL_CONFIG = {
  templateId: "split_studio",
  fullWidth: true,
  surfaceStyle: "bordered", // flat | bordered | elevated
  radius: 16, // 4 | 12 | 20 | 16
  fontScale: "standard", // compact | standard | relaxed
  paddingY: 52,
  bgColor: "#0b0f19",
  textColor: "#f8fafc",
  mutedColor: "#94a3b8",
  accentColor: "#ffffff",
  accentText: "#0b0f19",
  borderColor: "#1e293b",
  isLight: false,
  showPaymentIcons: true,
  monoPayments: false,
  showSocials: true,
  showBackToTop: true,
  showPromoBar: true,
  assurancePill: "Secure shopping",
  promoEyebrow: "Need help?",
  promoText: "Explore our catalog or reach out to our team for sizing and order guidance.",
  promoButton: "Shop collection",
  promoUrl: "/collections/all",
  brandName: "",
  tagline: "Thoughtfully designed essentials crafted for everyday durability.",
  contactEmail: "",
  businessHours: "Mon–Fri · 9:00 AM – 6:00 PM",
  supportNote: "Friendly email support for orders, sizing, and returns.",
  copyrightText: "All rights reserved.",
  newsletterHeading: "Stay in the loop",
  newsletterSubtext: "Early access to new arrivals, restocks, and store updates.",
  newsletterPlaceholder: "Enter your email address",
  newsletterButton: "Subscribe",
  newsletterSuccess: "You're subscribed. Check your inbox for updates.",
  trustBadges: [
    { enabled: true, icon: "shield", title: "Secure Checkout", subtitle: "Encrypted payment protection" },
    { enabled: true, icon: "truck", title: "Tracked Delivery", subtitle: "Clear updates from dispatch to door" },
    { enabled: true, icon: "refresh", title: "Easy Returns", subtitle: "Straightforward return instructions" },
    { enabled: true, icon: "chat", title: "Dedicated Support", subtitle: "Real help via email when needed" },
  ],
  columns: [
    {
      title: "Shop",
      links: [
        { label: "Home", url: "/" },
        { label: "All Products", url: "/collections/all" },
        { label: "Search", url: "/search" },
      ],
    },
    {
      title: "Policies",
      links: [
        { label: "Privacy Policy", url: "/policies/privacy-policy" },
        { label: "Refund Policy", url: "/policies/refund-policy" },
        { label: "Terms of Service", url: "/policies/terms-of-service" },
      ],
    },
    {
      title: "Support",
      links: [
        { label: "Shipping Policy", url: "/policies/shipping-policy" },
        { label: "Your Cart", url: "/cart" },
      ],
    },
  ],
  minimalLinks: [
    { label: "Home", url: "/" },
    { label: "Shop", url: "/collections/all" },
    { label: "Search", url: "/search" },
    { label: "Cart", url: "/cart" },
  ],
  socials: {
    instagram: "",
    tiktok: "",
    facebook: "",
    youtube: "",
    x: "",
  },
};

function expandHex(hex) {
  if (typeof hex !== "string") return "#000000";
  const v = hex.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(v)) return v;
  if (/^#[0-9a-fA-F]{3}$/.test(v)) {
    return "#" + v[1] + v[1] + v[2] + v[2] + v[3] + v[3];
  }
  return "#000000";
}

function isHexLight(hex) {
  const full = expandHex(hex);
  const r = parseInt(full.slice(1, 3), 16) / 255;
  const g = parseInt(full.slice(3, 5), 16) / 255;
  const b = parseInt(full.slice(5, 7), 16) / 255;
  return 0.299 * r + 0.587 * g + 0.114 * b > 0.55;
}

function sanitizeColor(value, fallback) {
  if (typeof value === "string" && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(value.trim())) {
    return expandHex(value.trim());
  }
  return fallback;
}

function sanitizeUrl(value, fallback = "/") {
  if (typeof value !== "string") return fallback;
  const v = value.trim();
  if (!v) return "";
  if (
    v.startsWith("/") ||
    v.startsWith("#") ||
    v.startsWith("https://") ||
    v.startsWith("http://") ||
    v.startsWith("mailto:") ||
    v.startsWith("tel:")
  ) {
    return v;
  }
  return fallback;
}

function sanitizeConfig(raw) {
  const templateId = ALLOWED_TEMPLATES.includes(raw?.templateId)
    ? raw.templateId
    : INITIAL_CONFIG.templateId;

  const surfaceStyle = ["flat", "bordered", "elevated"].includes(raw?.surfaceStyle)
    ? raw.surfaceStyle
    : INITIAL_CONFIG.surfaceStyle;

  const fontScale = ["compact", "standard", "relaxed"].includes(raw?.fontScale)
    ? raw.fontScale
    : INITIAL_CONFIG.fontScale;

  const paddingY = Math.min(96, Math.max(24, parseInt(raw?.paddingY, 10) || 52));
  const radius = Math.min(28, Math.max(0, parseInt(raw?.radius, 10) || 16));

  const bgColor = sanitizeColor(raw?.bgColor, INITIAL_CONFIG.bgColor);

  const trustBadges = Array.isArray(raw?.trustBadges)
    ? raw.trustBadges.slice(0, 4).map((b, i) => ({
        enabled: b?.enabled !== false,
        icon: ICON_OPTIONS.some((o) => o.value === b?.icon)
          ? b.icon
          : INITIAL_CONFIG.trustBadges[i]?.icon || "shield",
        title: String(b?.title ?? "").slice(0, 60),
        subtitle: String(b?.subtitle ?? "").slice(0, 100),
      }))
    : INITIAL_CONFIG.trustBadges;

  const columns = Array.isArray(raw?.columns)
    ? raw.columns.slice(0, 3).map((col) => ({
        title: String(col?.title ?? "").slice(0, 40),
        links: Array.isArray(col?.links)
          ? col.links
              .slice(0, 8)
              .map((l) => ({
                label: String(l?.label ?? "").slice(0, 50),
                url: sanitizeUrl(l?.url, "/"),
              }))
              .filter((l) => l.label.trim() !== "")
          : [],
      }))
    : INITIAL_CONFIG.columns;

  const minimalLinks = Array.isArray(raw?.minimalLinks)
    ? raw.minimalLinks
        .slice(0, 8)
        .map((l) => ({
          label: String(l?.label ?? "").slice(0, 40),
          url: sanitizeUrl(l?.url, "/"),
        }))
        .filter((l) => l.label.trim() !== "")
    : INITIAL_CONFIG.minimalLinks;

  const rawSocials = raw?.socials || {};
  const socials = {
    instagram: sanitizeUrl(rawSocials.instagram, ""),
    tiktok: sanitizeUrl(rawSocials.tiktok, ""),
    facebook: sanitizeUrl(rawSocials.facebook, ""),
    youtube: sanitizeUrl(rawSocials.youtube, ""),
    x: sanitizeUrl(rawSocials.x, ""),
  };

  return {
    templateId,
    fullWidth: raw?.fullWidth !== false,
    surfaceStyle,
    radius,
    fontScale,
    paddingY,
    bgColor,
    textColor: sanitizeColor(raw?.textColor, INITIAL_CONFIG.textColor),
    mutedColor: sanitizeColor(raw?.mutedColor, INITIAL_CONFIG.mutedColor),
    accentColor: sanitizeColor(raw?.accentColor, INITIAL_CONFIG.accentColor),
    accentText: sanitizeColor(raw?.accentText, INITIAL_CONFIG.accentText),
    borderColor: sanitizeColor(raw?.borderColor, INITIAL_CONFIG.borderColor),
    isLight: isHexLight(bgColor),
    showPaymentIcons: raw?.showPaymentIcons !== false,
    monoPayments: raw?.monoPayments === true,
    showSocials: raw?.showSocials !== false,
    showBackToTop: raw?.showBackToTop !== false,
    showPromoBar: raw?.showPromoBar !== false,
    assurancePill: String(raw?.assurancePill ?? "").slice(0, 40),
    promoEyebrow: String(raw?.promoEyebrow ?? "").slice(0, 28),
    promoText: String(raw?.promoText ?? "").slice(0, 140),
    promoButton: String(raw?.promoButton ?? "").slice(0, 32),
    promoUrl: sanitizeUrl(raw?.promoUrl, "/collections/all"),
    brandName: String(raw?.brandName ?? "").slice(0, 60),
    tagline: String(raw?.tagline ?? "").slice(0, 180),
    contactEmail: String(raw?.contactEmail ?? "").slice(0, 100),
    businessHours: String(raw?.businessHours ?? "").slice(0, 80),
    supportNote: String(raw?.supportNote ?? "").slice(0, 140),
    copyrightText: String(raw?.copyrightText ?? "").slice(0, 120),
    newsletterHeading: String(raw?.newsletterHeading ?? "").slice(0, 80),
    newsletterSubtext: String(raw?.newsletterSubtext ?? "").slice(0, 180),
    newsletterPlaceholder: String(raw?.newsletterPlaceholder ?? "").slice(0, 60),
    newsletterButton: String(raw?.newsletterButton ?? "").slice(0, 30),
    newsletterSuccess: String(raw?.newsletterSuccess ?? "").slice(0, 140),
    trustBadges,
    columns,
    minimalLinks,
    socials,
  };
}

// ================= 后端 Loader =================
export const loader = async ({ request }) => {
  const { admin } = await authenticate.admin(request);

  const response = await admin.graphql(`#graphql
    query LoadFootCraftV2 {
      currentAppInstallation {
        id
        metafield(namespace: "footer_craft", key: "config_v2") {
          value
        }
      }
      shop {
        name
        contactEmail
      }
    }
  `);

  const payload = await response.json();
  const installation = payload?.data?.currentAppInstallation;
  const shop = payload?.data?.shop || {};

  let stored = {};
  if (installation?.metafield?.value) {
    try {
      stored = JSON.parse(installation.metafield.value);
    } catch {
      stored = {};
    }
  }

  const defaults = {
    ...INITIAL_CONFIG,
    brandName: shop.name || "",
    contactEmail: shop.contactEmail || "",
  };

  const merged = {
    ...defaults,
    ...stored,
    socials: { ...INITIAL_CONFIG.socials, ...(stored.socials || {}) },
  };
  merged.isLight = isHexLight(merged.bgColor);

  return {
    ownerId: installation?.id || "",
    shopName: shop.name || "Your Store",
    shopEmail: shop.contactEmail || "",
    config: merged,
  };
};

// ================= 后端 Action =================
export const action = async ({ request }) => {
  const { admin } = await authenticate.admin(request);
  const body = await request.formData();
  const ownerId = String(body.get("ownerId") || "");
  const rawJson = String(body.get("config") || "{}");

  if (!ownerId) {
    return { saved: false, message: "Missing app installation identifier." };
  }

  let parsed;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { saved: false, message: "Invalid configuration format." };
  }

  const cleanConfig = sanitizeConfig(parsed);

  try {
    const res = await admin.graphql(
      `#graphql
      mutation SaveFootCraftV2($metafields: [MetafieldsSetInput!]!) {
        metafieldsSet(metafields: $metafields) {
          metafields {
            id
          }
          userErrors {
            field
            message
          }
        }
      }`,
      {
        variables: {
          metafields: [
            {
              ownerId,
              namespace: "footer_craft",
              key: "config_v2",
              type: "json",
              value: JSON.stringify(cleanConfig),
            },
          ],
        },
      }
    );

    const out = await res.json();
    const errs = out?.data?.metafieldsSet?.userErrors || [];
    if (errs.length > 0) {
      return { saved: false, message: errs[0].message };
    }
    return {
      saved: true,
      message: "Published! Hard-refresh your storefront to inspect the updated footer.",
      savedConfig: cleanConfig,
    };
  } catch (e) {
    console.error("FootCraft v2 save failed:", e);
    return { saved: false, message: "Unable to save settings right now. Please try again." };
  }
};

// ================= UI 小组件 =================
function TemplateThumb({ id, active }) {
  const stroke = active ? "#0f172a" : "#64748b";
  const soft = active ? "#cbd5e1" : "#e2e8f0";
  const accent = active ? "#0f172a" : "#475569";

  return (
    <svg
      width="100%"
      height="46"
      viewBox="0 0 140 46"
      fill="none"
      style={{ display: "block", borderRadius: "6px", background: active ? "#e2e8f0" : "#f1f5f9" }}
    >
      {id === "split_studio" && (
        <>
          <rect x="6" y="6" width="52" height="34" rx="4" fill="#fff" stroke={stroke} strokeWidth="1" />
          <rect x="11" y="12" width="24" height="4" rx="2" fill={accent} />
          <rect x="11" y="20" width="32" height="3" rx="1.5" fill={soft} />
          <rect x="11" y="28" width="28" height="6" rx="2" fill={soft} />
          <rect x="41" y="28" width="12" height="6" rx="2" fill={accent} />
          <rect x="64" y="6" width="33" height="15" rx="3" fill="#fff" stroke={stroke} strokeWidth="1" />
          <rect x="101" y="6" width="33" height="15" rx="3" fill="#fff" stroke={stroke} strokeWidth="1" />
          <rect x="64" y="25" width="33" height="15" rx="3" fill="#fff" stroke={stroke} strokeWidth="1" />
          <rect x="101" y="25" width="33" height="15" rx="3" fill="#fff" stroke={stroke} strokeWidth="1" />
        </>
      )}
      {id === "luxe_brand_hub" && (
        <>
          <rect x="6" y="6" width="128" height="11" rx="3" fill="#fff" stroke={stroke} strokeWidth="1" />
          <rect x="12" y="10" width="28" height="3" rx="1.5" fill={accent} />
          <rect x="86" y="9" width="30" height="5" rx="2" fill={soft} />
          <rect x="118" y="9" width="11" height="5" rx="2" fill={accent} />
          <rect x="8" y="23" width="26" height="3" rx="1.5" fill={accent} />
          <rect x="42" y="23" width="18" height="2.5" rx="1" fill={accent} />
          <rect x="42" y="28" width="22" height="2" rx="1" fill={soft} />
          <rect x="42" y="33" width="16" height="2" rx="1" fill={soft} />
          <rect x="74" y="23" width="18" height="2.5" rx="1" fill={accent} />
          <rect x="74" y="28" width="22" height="2" rx="1" fill={soft} />
          <rect x="74" y="33" width="16" height="2" rx="1" fill={soft} />
          <rect x="106" y="23" width="18" height="2.5" rx="1" fill={accent} />
          <rect x="106" y="28" width="22" height="2" rx="1" fill={soft} />
          <rect x="106" y="33" width="16" height="2" rx="1" fill={soft} />
        </>
      )}
      {id === "spotlight_promo" && (
        <>
          <rect x="6" y="6" width="128" height="12" rx="3" fill={accent} />
          <rect x="12" y="10.5" width="60" height="3" rx="1.5" fill="#fff" opacity="0.85" />
          <rect x="102" y="9" width="26" height="6" rx="3" fill="#fff" />
          <rect x="6" y="23" width="29" height="17" rx="3" fill="#fff" stroke={stroke} strokeWidth="1" />
          <rect x="39" y="23" width="29" height="17" rx="3" fill="#fff" stroke={stroke} strokeWidth="1" />
          <rect x="72" y="23" width="29" height="17" rx="3" fill="#fff" stroke={stroke} strokeWidth="1" />
          <rect x="105" y="23" width="29" height="17" rx="3" fill="#fff" stroke={stroke} strokeWidth="1" />
        </>
      )}
      {id === "modern_trust_grid" && (
        <>
          <rect x="6" y="6" width="38" height="15" rx="3" fill="#fff" stroke={stroke} strokeWidth="1" />
          <rect x="48" y="6" width="38" height="15" rx="3" fill="#fff" stroke={stroke} strokeWidth="1" />
          <rect x="6" y="25" width="38" height="15" rx="3" fill="#fff" stroke={stroke} strokeWidth="1" />
          <rect x="48" y="25" width="38" height="15" rx="3" fill="#fff" stroke={stroke} strokeWidth="1" />
          <rect x="92" y="6" width="42" height="34" rx="4" fill="#fff" stroke={accent} strokeWidth="1.2" />
          <rect x="98" y="12" width="22" height="3" rx="1.5" fill={accent} />
          <rect x="98" y="19" width="28" height="2.5" rx="1" fill={soft} />
          <rect x="98" y="24" width="24" height="2.5" rx="1" fill={soft} />
          <rect x="98" y="31" width="18" height="4" rx="2" fill={accent} />
        </>
      )}
      {id === "minimal_wordmark" && (
        <>
          <rect x="8" y="7" width="14" height="2.5" rx="1" fill={stroke} />
          <rect x="26" y="7" width="14" height="2.5" rx="1" fill={stroke} />
          <rect x="44" y="7" width="14" height="2.5" rx="1" fill={stroke} />
          <circle cx="116" cy="8.5" r="3" fill={soft} />
          <circle cx="126" cy="8.5" r="3" fill={soft} />
          <rect x="8" y="16" width="124" height="14" rx="3" fill={accent} opacity="0.16" />
          <text x="70" y="27" textAnchor="middle" fill={accent} fontSize="12" fontWeight="800" fontFamily="system-ui">
            BRAND
          </text>
          <rect x="8" y="36" width="40" height="2.5" rx="1" fill={soft} />
          <rect x="100" y="36" width="32" height="2.5" rx="1" fill={soft} />
        </>
      )}
    </svg>
  );
}

function ColorSwatchField({ label, value, onChange }) {
  const safeHex = expandHex(value);
  return (
    <TextField
      label={label}
      value={value}
      onChange={onChange}
      autoComplete="off"
      prefix={
        <input
          type="color"
          aria-label={`Pick ${label}`}
          value={safeHex}
          onChange={(e) => onChange(e.target.value)}
          style={{
            width: "18px",
            height: "18px",
            padding: 0,
            border: "1px solid rgba(0,0,0,0.2)",
            borderRadius: "4px",
            cursor: "pointer",
            background: "transparent",
          }}
        />
      }
    />
  );
}

function IconGlyph({ type }) {
  const paths = {
    shield: <path d="M12 2l8 4v6c0 5-3.4 9.4-8 10-4.6-.6-8-5-8-10V6l8-4zm-3 10l2 2 4-4" />,
    truck: (
      <>
        <rect x="1" y="5" width="14" height="11" rx="1" />
        <path d="M15 9h4l3 3v4h-7V9z" />
        <circle cx="6" cy="18" r="2" />
        <circle cx="18" cy="18" r="2" />
      </>
    ),
    refresh: <path d="M3 12a9 9 0 0 1 15.3-6.4L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.3 6.4L3 16M3 21v-5h5" />,
    chat: <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.8A8 8 0 1 1 21 12z" />,
    lock: (
      <>
        <rect x="5" y="11" width="14" height="10" rx="2" />
        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
      </>
    ),
    star: <polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.7 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2" />,
  };
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      {paths[type] || paths.shield}
    </svg>
  );
}

function LivePreview({ cfg, shopName, mode }) {
  const isMobile = mode === "mobile";
  const light = isHexLight(cfg.bgColor);
  const displayBrand = cfg.brandName || shopName;
  const activeBadges = (cfg.trustBadges || []).filter((b) => b.enabled !== false);
  const activeSocials = Object.entries(cfg.socials || {}).filter(([, url]) => url.trim() !== "");
  const year = new Date().getFullYear();

  const cardBg =
    cfg.surfaceStyle === "flat"
      ? "transparent"
      : light
      ? "#ffffff"
      : "rgba(255,255,255,0.05)";
  const cardBorder =
    cfg.surfaceStyle === "flat" ? "transparent" : `1px solid ${cfg.borderColor}`;
  const cardShadow =
    cfg.surfaceStyle === "elevated"
      ? light
        ? "0 8px 20px rgba(15,23,42,0.07)"
        : "0 10px 24px rgba(0,0,0,0.28)"
      : "none";
  const r = `${Math.min(20, cfg.radius)}px`;

  const scale = cfg.fontScale === "compact" ? 0.92 : cfg.fontScale === "relaxed" ? 1.06 : 1;

  const payRow = cfg.showPaymentIcons ? (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "5px",
        alignItems: "center",
        filter: cfg.monoPayments ? "grayscale(1)" : "none",
        opacity: cfg.monoPayments ? 0.78 : 1,
      }}
    >
      {["VISA", "MC", "AMEX", "PayPal"].map((p) => (
        <span
          key={p}
          style={{
            fontSize: "9px",
            padding: "2px 5px",
            borderRadius: "3px",
            background: "#fff",
            color: "#0f172a",
            border: "1px solid rgba(0,0,0,0.12)",
            fontWeight: 700,
          }}
        >
          {p}
        </span>
      ))}
    </div>
  ) : null;

  const topChip = cfg.showBackToTop ? (
    <span
      style={{
        fontSize: "10px",
        padding: "3px 8px",
        borderRadius: "999px",
        border: `1px solid ${cfg.borderColor}`,
        color: cfg.textColor,
      }}
    >
      ↑ Top
    </span>
  ) : null;

  const socialChips =
    cfg.showSocials && activeSocials.length > 0 ? (
      <div style={{ display: "flex", gap: "5px", flexWrap: "wrap" }}>
        {activeSocials.map(([k]) => (
          <span
            key={k}
            style={{
              fontSize: "9px",
              padding: "2px 7px",
              borderRadius: "999px",
              border: `1px solid ${cfg.borderColor}`,
              textTransform: "capitalize",
            }}
          >
            {k}
          </span>
        ))}
      </div>
    ) : null;

  const cardStyle = {
    background: cardBg,
    border: cardBorder,
    borderRadius: r,
    boxShadow: cardShadow,
    padding: "12px",
  };

  return (
    <div
      style={{
        padding: cfg.fullWidth ? 0 : "12px",
        background: cfg.fullWidth ? "transparent" : "#e2e8f0",
        borderRadius: "10px",
      }}
    >
      <div
        style={{
          width: isMobile ? "310px" : "100%",
          maxWidth: "100%",
          margin: "0 auto",
          borderRadius: cfg.fullWidth ? "10px" : r,
          overflow: "hidden",
          border: `1px solid ${cfg.fullWidth ? "#cbd5e1" : cfg.borderColor}`,
          backgroundColor: cfg.bgColor,
          color: cfg.textColor,
          padding: `${Math.min(34, Math.max(16, Math.round(cfg.paddingY * 0.55)))}px 16px`,
          fontFamily: "system-ui, -apple-system, sans-serif",
          fontSize: `${12 * scale}px`,
          lineHeight: 1.45,
        }}
      >
        {cfg.templateId === "split_studio" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: isMobile ? "1fr" : "1.15fr 1fr",
                gap: "10px",
              }}
            >
              <div style={{ ...cardStyle, display: "flex", flexDirection: "column", gap: "8px" }}>
                {cfg.assurancePill && (
                  <span
                    style={{
                      alignSelf: "flex-start",
                      fontSize: "9px",
                      fontWeight: 700,
                      padding: "2px 8px",
                      borderRadius: "999px",
                      border: `1px solid ${cfg.borderColor}`,
                      color: cfg.mutedColor,
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                    }}
                  >
                    {cfg.assurancePill}
                  </span>
                )}
                <div style={{ fontWeight: 700, fontSize: "14px" }}>{cfg.newsletterHeading}</div>
                <div style={{ color: cfg.mutedColor, fontSize: "11px" }}>{cfg.newsletterSubtext}</div>
                <div style={{ display: "flex", gap: "6px", flexDirection: isMobile ? "column" : "row", marginTop: "4px" }}>
                  <div
                    style={{
                      flex: 1,
                      padding: "6px 9px",
                      borderRadius: "999px",
                      border: `1px solid ${cfg.borderColor}`,
                      color: cfg.mutedColor,
                      fontSize: "10px",
                    }}
                  >
                    {cfg.newsletterPlaceholder}
                  </div>
                  <div
                    style={{
                      padding: "6px 12px",
                      borderRadius: "999px",
                      background: cfg.accentColor,
                      color: cfg.accentText,
                      fontWeight: 700,
                      fontSize: "10px",
                      textAlign: "center",
                    }}
                  >
                    {cfg.newsletterButton}
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr",
                  gap: "8px",
                }}
              >
                {activeBadges.map((b, i) => (
                  <div key={i} style={{ ...cardStyle, padding: "10px", display: "flex", flexDirection: "column", gap: "5px" }}>
                    <span style={{ color: cfg.textColor }}>
                      <IconGlyph type={b.icon} />
                    </span>
                    <div style={{ fontWeight: 700, fontSize: "11px" }}>{b.title}</div>
                    <div style={{ color: cfg.mutedColor, fontSize: "10px" }}>{b.subtitle}</div>
                  </div>
                ))}
              </div>
            </div>

            <div
              style={{
                borderTop: `1px solid ${cfg.borderColor}`,
                paddingTop: "10px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "8px",
              }}
            >
              {payRow || <span style={{ fontSize: "10px", color: cfg.mutedColor }}>© {year} {displayBrand}</span>}
              {topChip}
            </div>
          </div>
        )}

        {cfg.templateId === "luxe_brand_hub" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <div
              style={{
                ...cardStyle,
                display: "flex",
                flexDirection: isMobile ? "column" : "row",
                justifyContent: "space-between",
                alignItems: isMobile ? "stretch" : "center",
                gap: "10px",
              }}
            >
              <div>
                <div style={{ fontWeight: 700, fontSize: "13px" }}>{cfg.newsletterHeading}</div>
                <div style={{ color: cfg.mutedColor, fontSize: "10px" }}>{cfg.newsletterSubtext}</div>
              </div>
              <div style={{ display: "flex", gap: "5px", flexDirection: isMobile ? "column" : "row" }}>
                <div style={{ padding: "5px 9px", borderRadius: "999px", border: `1px solid ${cfg.borderColor}`, color: cfg.mutedColor, fontSize: "10px", minWidth: isMobile ? "auto" : "120px" }}>
                  {cfg.newsletterPlaceholder}
                </div>
                <div style={{ padding: "5px 11px", borderRadius: "999px", background: cfg.accentColor, color: cfg.accentText, fontWeight: 700, fontSize: "10px", textAlign: "center" }}>
                  {cfg.newsletterButton}
                </div>
              </div>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: isMobile ? "1fr" : "1.2fr 1fr 1fr 1fr",
                gap: "12px",
              }}
            >
              <div>
                <div style={{ fontWeight: 800, fontSize: "14px", letterSpacing: "-0.02em" }}>{displayBrand}</div>
                <div style={{ color: cfg.mutedColor, fontSize: "10px", marginTop: "4px" }}>{cfg.tagline}</div>
                {socialChips && <div style={{ marginTop: "8px" }}>{socialChips}</div>}
              </div>
              {cfg.columns.map((col, idx) => (
                <div
                  key={idx}
                  style={
                    isMobile
                      ? { borderBottom: `1px solid ${cfg.borderColor}`, paddingBottom: "8px" }
                      : undefined
                  }
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontWeight: 700,
                      fontSize: "10px",
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                      marginBottom: isMobile ? 0 : "5px",
                    }}
                  >
                    <span>{col.title}</span>
                    {isMobile && <span style={{ color: cfg.mutedColor }}>+</span>}
                  </div>
                  {!isMobile && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
                      {col.links.map((l, j) => (
                        <span key={j} style={{ color: cfg.mutedColor, fontSize: "10px" }}>
                          {l.label}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div style={{ borderTop: `1px solid ${cfg.borderColor}`, paddingTop: "10px", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
              <span style={{ color: cfg.mutedColor, fontSize: "10px" }}>
                © {year} {displayBrand}. {cfg.copyrightText}
              </span>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                {payRow}
                {topChip}
              </div>
            </div>
          </div>
        )}

        {cfg.templateId === "spotlight_promo" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {cfg.showPromoBar && (
              <div
                style={{
                  borderRadius: r,
                  padding: "12px 14px",
                  background: cfg.accentColor,
                  color: cfg.accentText,
                  display: "flex",
                  flexDirection: isMobile ? "column" : "row",
                  justifyContent: "space-between",
                  alignItems: isMobile ? "flex-start" : "center",
                  gap: "8px",
                }}
              >
                <div>
                  {cfg.promoEyebrow && (
                    <div style={{ fontSize: "9px", fontWeight: 700, textTransform: "uppercase", opacity: 0.78 }}>
                      {cfg.promoEyebrow}
                    </div>
                  )}
                  <div style={{ fontSize: "12px", fontWeight: 700 }}>{cfg.promoText}</div>
                </div>
                {cfg.promoButton && (
                  <span
                    style={{
                      fontSize: "10px",
                      fontWeight: 700,
                      padding: "5px 11px",
                      borderRadius: "999px",
                      background: cfg.accentText,
                      color: cfg.accentColor,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {cfg.promoButton} →
                  </span>
                )}
              </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(2, minmax(0, 1fr))", gap: "8px" }}>
              {activeBadges.map((b, i) => (
                <div key={i} style={{ ...cardStyle, display: "flex", alignItems: "flex-start", gap: "8px" }}>
                  <span style={{ padding: "5px", borderRadius: "8px", border: `1px solid ${cfg.borderColor}` }}>
                    <IconGlyph type={b.icon} />
                  </span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "11px" }}>{b.title}</div>
                    <div style={{ color: cfg.mutedColor, fontSize: "10px" }}>{b.subtitle}</div>
                  </div>
                </div>
              ))}
            </div>

            {payRow && (
              <div style={{ borderTop: `1px solid ${cfg.borderColor}`, paddingTop: "10px", display: "flex", justifyContent: "center" }}>
                {payRow}
              </div>
            )}
          </div>
        )}

        {cfg.templateId === "modern_trust_grid" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1.5fr 1fr", gap: "10px" }}>
              <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: "8px" }}>
                {activeBadges.map((b, i) => (
                  <div key={i} style={{ ...cardStyle, padding: "10px" }}>
                    <IconGlyph type={b.icon} />
                    <div style={{ fontWeight: 700, fontSize: "11px", marginTop: "6px" }}>{b.title}</div>
                    <div style={{ color: cfg.mutedColor, fontSize: "10px" }}>{b.subtitle}</div>
                  </div>
                ))}
              </div>
              <div style={{ ...cardStyle, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "8px" }}>
                <div>
                  <div style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase", color: cfg.mutedColor }}>
                    Support Desk
                  </div>
                  <div style={{ fontWeight: 700, fontSize: "12px", marginTop: "3px" }}>{displayBrand}</div>
                  <div style={{ color: cfg.mutedColor, fontSize: "10px", marginTop: "3px" }}>{cfg.supportNote}</div>
                  {cfg.contactEmail && (
                    <div style={{ fontSize: "10px", textDecoration: "underline", marginTop: "5px" }}>
                      {cfg.contactEmail}
                    </div>
                  )}
                  {cfg.businessHours && (
                    <div style={{ fontSize: "10px", color: cfg.mutedColor }}>{cfg.businessHours}</div>
                  )}
                </div>
                {socialChips}
              </div>
            </div>
            {payRow && (
              <div style={{ borderTop: `1px solid ${cfg.borderColor}`, paddingTop: "10px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "6px" }}>
                {payRow}
                {topChip}
              </div>
            )}
          </div>
        )}

        {cfg.templateId === "minimal_wordmark" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                {cfg.minimalLinks.map((lnk, i) => (
                  <span key={i} style={{ fontSize: "11px" }}>{lnk.label}</span>
                ))}
              </div>
              {socialChips}
            </div>
            <div
              style={{
                fontWeight: 900,
                letterSpacing: "-0.04em",
                lineHeight: 0.92,
                fontSize: isMobile ? "30px" : "42px",
                textAlign: "center",
                padding: "10px 0",
                wordBreak: "break-word",
                opacity: 0.92,
              }}
            >
              {displayBrand.toUpperCase()}
            </div>
            <div style={{ borderTop: `1px solid ${cfg.borderColor}`, paddingTop: "10px", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
              <span style={{ color: cfg.mutedColor, fontSize: "10px" }}>
                © {year} {displayBrand}. {cfg.copyrightText}
              </span>
              <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
                {payRow}
                {topChip}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ================= 后台主页面 =================
export default function FootCraftV2Dashboard() {
  const { ownerId, shopName, shopEmail, config: initialCfg } = useLoaderData();
  const actionResult = useActionData();
  const submit = useSubmit();
  const nav = useNavigation();

  const saving = nav.state === "submitting";
  const [baseline, setBaseline] = useState(initialCfg);
  const [cfg, setCfg] = useState(initialCfg);
  const [activeTab, setActiveTab] = useState(0);
  const [previewMode, setPreviewMode] = useState("desktop");
  const [noticeOpen, setNoticeOpen] = useState(false);

  useEffect(() => {
    if (actionResult) {
      setNoticeOpen(true);
      if (actionResult.savedConfig) {
        setCfg(actionResult.savedConfig);
        setBaseline(actionResult.savedConfig);
      }
    }
  }, [actionResult]);

  const isDirty = useMemo(
    () => JSON.stringify(cfg) !== JSON.stringify(baseline),
    [cfg, baseline]
  );

  const setField = (key, val) => setCfg((prev) => ({ ...prev, [key]: val }));
  const setSocial = (key, val) =>
    setCfg((prev) => ({ ...prev, socials: { ...prev.socials, [key]: val } }));

  const applyPreset = (presetColors) => {
    setCfg((prev) => ({
      ...prev,
      ...presetColors,
      isLight: isHexLight(presetColors.bgColor),
    }));
  };

  const updateBadge = (index, field, val) => {
    setCfg((prev) => ({
      ...prev,
      trustBadges: prev.trustBadges.map((b, i) => (i === index ? { ...b, [field]: val } : b)),
    }));
  };

  const updateColumnTitle = (colIdx, title) => {
    setCfg((prev) => ({
      ...prev,
      columns: prev.columns.map((c, i) => (i === colIdx ? { ...c, title } : c)),
    }));
  };

  const updateColumnLink = (colIdx, linkIdx, field, val) => {
    setCfg((prev) => ({
      ...prev,
      columns: prev.columns.map((c, i) =>
        i === colIdx
          ? { ...c, links: c.links.map((l, j) => (j === linkIdx ? { ...l, [field]: val } : l)) }
          : c
      ),
    }));
  };

  const moveColumnLink = (colIdx, linkIdx, delta) => {
    setCfg((prev) => ({
      ...prev,
      columns: prev.columns.map((c, i) => {
        if (i !== colIdx) return c;
        const target = linkIdx + delta;
        if (target < 0 || target >= c.links.length) return c;
        const next = [...c.links];
        [next[linkIdx], next[target]] = [next[target], next[linkIdx]];
        return { ...c, links: next };
      }),
    }));
  };

  const addColumnLink = (colIdx) => {
    setCfg((prev) => ({
      ...prev,
      columns: prev.columns.map((c, i) =>
        i === colIdx && c.links.length < 8
          ? { ...c, links: [...c.links, { label: "New Link", url: "/collections/all" }] }
          : c
      ),
    }));
  };

  const removeColumnLink = (colIdx, linkIdx) => {
    setCfg((prev) => ({
      ...prev,
      columns: prev.columns.map((c, i) =>
        i === colIdx ? { ...c, links: c.links.filter((_, j) => j !== linkIdx) } : c
      ),
    }));
  };

  const updateMinimalLink = (idx, field, val) => {
    setCfg((prev) => ({
      ...prev,
      minimalLinks: prev.minimalLinks.map((l, i) => (i === idx ? { ...l, [field]: val } : l)),
    }));
  };

  const moveMinimalLink = (idx, delta) => {
    setCfg((prev) => {
      const target = idx + delta;
      if (target < 0 || target >= prev.minimalLinks.length) return prev;
      const next = [...prev.minimalLinks];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, minimalLinks: next };
    });
  };

  const addMinimalLink = () => {
    setCfg((prev) =>
      prev.minimalLinks.length < 8
        ? { ...prev, minimalLinks: [...prev.minimalLinks, { label: "New Link", url: "/" }] }
        : prev
    );
  };

  const removeMinimalLink = (idx) => {
    setCfg((prev) => ({
      ...prev,
      minimalLinks: prev.minimalLinks.filter((_, i) => i !== idx),
    }));
  };

  const handleDiscard = () => setCfg(baseline);

  const handleResetDefaults = () => {
    setCfg({
      ...INITIAL_CONFIG,
      brandName: shopName || "",
      contactEmail: shopEmail || "",
      isLight: isHexLight(INITIAL_CONFIG.bgColor),
    });
  };

  const handleSave = () => {
    setNoticeOpen(false);
    submit({ ownerId, config: JSON.stringify(cfg) }, { method: "post" });
  };

  const tabs = [
    { id: "design", content: "Design & Layout", panelID: "panel-design" },
    { id: "content", content: "Content & Trust", panelID: "panel-content" },
    { id: "links", content: "Navigation & Socials", panelID: "panel-links" },
  ];

  return (
    <Page
      title="FootCraft Studio"
      titleMetadata={
        isDirty ? (
          <Badge tone="attention">Unsaved changes</Badge>
        ) : (
          <Badge tone="success">Published</Badge>
        )
      }
      subtitle="Modern footer templates, Bento trust sections & wordmark layouts — zero external APIs."
      primaryAction={{
        content: saving ? "Publishing..." : "Save & Publish",
        onAction: handleSave,
        loading: saving,
      }}
      secondaryActions={[
        ...(isDirty ? [{ content: "Discard", onAction: handleDiscard }] : []),
        { content: "Reset Defaults", onAction: handleResetDefaults },
      ]}
    >
      <BlockStack gap="400">
        {noticeOpen && actionResult && (
          <Banner
            tone={actionResult.saved ? "success" : "critical"}
            title={actionResult.message}
            onDismiss={() => setNoticeOpen(false)}
          />
        )}

        <Layout>
          <Layout.Section>
            <Card padding="0">
              <Tabs tabs={tabs} selected={activeTab} onSelect={setActiveTab} fitted>
                <Box padding="400">
                  {activeTab === 0 && (
                    <BlockStack gap="500">
                      <BlockStack gap="300">
                        <Text as="h2" variant="headingMd">
                          Choose a Layout Template
                        </Text>
                        <InlineGrid columns={{ xs: 1, sm: 2 }} gap="300">
                          {TEMPLATE_OPTIONS.map((tpl) => {
                            const active = cfg.templateId === tpl.id;
                            return (
                              <button
                                key={tpl.id}
                                type="button"
                                onClick={() => setField("templateId", tpl.id)}
                                style={{
                                  textAlign: "left",
                                  padding: "12px",
                                  borderRadius: "10px",
                                  cursor: "pointer",
                                  border: active ? "2px solid #0f172a" : "1px solid #cbd5e1",
                                  backgroundColor: active ? "#f8fafc" : "#ffffff",
                                }}
                              >
                                <BlockStack gap="200">
                                  <TemplateThumb id={tpl.id} active={active} />
                                  <InlineStack align="space-between" blockAlign="center">
                                    <Text as="span" variant="headingSm">
                                      {tpl.name}
                                    </Text>
                                    <Badge tone={tpl.tag === "Enhancer" ? "info" : "attention"}>
                                      {tpl.tag}
                                    </Badge>
                                  </InlineStack>
                                  <Text as="p" variant="bodySm" tone="subdued">
                                    {tpl.desc}
                                  </Text>
                                </BlockStack>
                              </button>
                            );
                          })}
                        </InlineGrid>
                      </BlockStack>

                      <Divider />

                      <BlockStack gap="300">
                        <InlineStack align="space-between" blockAlign="center" wrap>
                          <Text as="h2" variant="headingMd">
                            Color Palette
                          </Text>
                          <InlineStack gap="150" wrap>
                            {COLOR_PRESETS.map((p) => (
                              <Button
                                key={p.id}
                                size="slim"
                                onClick={() => applyPreset(p.colors)}
                              >
                                {p.label}
                              </Button>
                            ))}
                          </InlineStack>
                        </InlineStack>
                        <InlineGrid columns={{ xs: 1, sm: 3 }} gap="300">
                          <ColorSwatchField label="Background" value={cfg.bgColor} onChange={(v) => setField("bgColor", v)} />
                          <ColorSwatchField label="Primary text" value={cfg.textColor} onChange={(v) => setField("textColor", v)} />
                          <ColorSwatchField label="Muted text" value={cfg.mutedColor} onChange={(v) => setField("mutedColor", v)} />
                          <ColorSwatchField label="Accent / Button" value={cfg.accentColor} onChange={(v) => setField("accentColor", v)} />
                          <ColorSwatchField label="Accent text" value={cfg.accentText} onChange={(v) => setField("accentText", v)} />
                          <ColorSwatchField label="Border / Divider" value={cfg.borderColor} onChange={(v) => setField("borderColor", v)} />
                        </InlineGrid>
                      </BlockStack>

                      <Divider />

                      <BlockStack gap="300">
                        <Text as="h2" variant="headingMd">
                          Frame, Surface &amp; Typography
                        </Text>
                        <InlineGrid columns={{ xs: 1, sm: 2 }} gap="300">
                          <Select
                            label="Container mode"
                            options={[
                              { label: "Full-width (edge-to-edge)", value: "full" },
                              { label: "Contained card (rounded box)", value: "boxed" },
                            ]}
                            value={cfg.fullWidth ? "full" : "boxed"}
                            onChange={(v) => setField("fullWidth", v === "full")}
                          />
                          <Select
                            label="Card surface style"
                            options={[
                              { label: "Bordered Bento", value: "bordered" },
                              { label: "Elevated shadow", value: "elevated" },
                              { label: "Flat minimal", value: "flat" },
                            ]}
                            value={cfg.surfaceStyle}
                            onChange={(v) => setField("surfaceStyle", v)}
                          />
                          <Select
                            label="Corner roundness"
                            options={[
                              { label: "Sharp (4px)", value: "4" },
                              { label: "Balanced (12px)", value: "12" },
                              { label: "Modern (16px)", value: "16" },
                              { label: "Soft pill (24px)", value: "24" },
                            ]}
                            value={String(cfg.radius)}
                            onChange={(v) => setField("radius", parseInt(v, 10))}
                          />
                          <Select
                            label="Vertical padding"
                            options={[
                              { label: "Compact (32px)", value: "32" },
                              { label: "Comfortable (52px)", value: "52" },
                              { label: "Editorial (76px)", value: "76" },
                            ]}
                            value={String(cfg.paddingY)}
                            onChange={(v) => setField("paddingY", parseInt(v, 10))}
                          />
                          <Select
                            label="Typography scale"
                            options={[
                              { label: "Compact", value: "compact" },
                              { label: "Standard", value: "standard" },
                              { label: "Relaxed", value: "relaxed" },
                            ]}
                            value={cfg.fontScale}
                            onChange={(v) => setField("fontScale", v)}
                          />
                        </InlineGrid>

                        <InlineGrid columns={{ xs: 1, sm: 2 }} gap="200">
                          <Checkbox
                            label="Show live enabled payment icons"
                            checked={cfg.showPaymentIcons}
                            onChange={(v) => setField("showPaymentIcons", v)}
                          />
                          <Checkbox
                            label="Muted monochrome payment icons"
                            checked={cfg.monoPayments}
                            disabled={!cfg.showPaymentIcons}
                            onChange={(v) => setField("monoPayments", v)}
                          />
                          <Checkbox
                            label="Show Back-to-Top button"
                            checked={cfg.showBackToTop}
                            onChange={(v) => setField("showBackToTop", v)}
                          />
                          <Checkbox
                            label="Show social links when URLs are set"
                            checked={cfg.showSocials}
                            onChange={(v) => setField("showSocials", v)}
                          />
                        </InlineGrid>
                      </BlockStack>
                    </BlockStack>
                  )}

                  {activeTab === 1 && (
                    <BlockStack gap="500">
                      <BlockStack gap="300">
                        <Text as="h2" variant="headingMd">
                          Brand Identity
                        </Text>
                        <InlineGrid columns={{ xs: 1, sm: 2 }} gap="300">
                          <TextField
                            label="Brand / Wordmark name"
                            value={cfg.brandName}
                            onChange={(v) => setField("brandName", v)}
                            placeholder={shopName}
                            autoComplete="off"
                          />
                          <TextField
                            label="Copyright suffix"
                            value={cfg.copyrightText}
                            onChange={(v) => setField("copyrightText", v)}
                            autoComplete="off"
                          />
                        </InlineGrid>
                        <TextField
                          label="Short tagline"
                          value={cfg.tagline}
                          onChange={(v) => setField("tagline", v)}
                          multiline={2}
                          autoComplete="off"
                        />
                        <TextField
                          label="Eyebrow badge pill (used in Bento template)"
                          value={cfg.assurancePill}
                          onChange={(v) => setField("assurancePill", v)}
                          autoComplete="off"
                        />
                      </BlockStack>

                      <Divider />

                      <BlockStack gap="300">
                        <Text as="h2" variant="headingMd">
                          Newsletter Form (Native Shopify Customer Form)
                        </Text>
                        <TextField
                          label="Heading"
                          value={cfg.newsletterHeading}
                          onChange={(v) => setField("newsletterHeading", v)}
                          autoComplete="off"
                        />
                        <TextField
                          label="Subtitle"
                          value={cfg.newsletterSubtext}
                          onChange={(v) => setField("newsletterSubtext", v)}
                          autoComplete="off"
                        />
                        <InlineGrid columns={{ xs: 1, sm: 2 }} gap="300">
                          <TextField
                            label="Email placeholder"
                            value={cfg.newsletterPlaceholder}
                            onChange={(v) => setField("newsletterPlaceholder", v)}
                            autoComplete="off"
                          />
                          <TextField
                            label="Button label"
                            value={cfg.newsletterButton}
                            onChange={(v) => setField("newsletterButton", v)}
                            autoComplete="off"
                          />
                        </InlineGrid>
                        <TextField
                          label="Success confirmation message"
                          value={cfg.newsletterSuccess}
                          onChange={(v) => setField("newsletterSuccess", v)}
                          autoComplete="off"
                        />
                      </BlockStack>

                      <Divider />

                      <BlockStack gap="300">
                        <Checkbox
                          label="Enable top Promo / Callout bar (used in Promo CTA template)"
                          checked={cfg.showPromoBar}
                          onChange={(v) => setField("showPromoBar", v)}
                        />
                        {cfg.showPromoBar && (
                          <BlockStack gap="200">
                            <InlineGrid columns={{ xs: 1, sm: 2 }} gap="300">
                              <TextField
                                label="Eyebrow label"
                                value={cfg.promoEyebrow}
                                onChange={(v) => setField("promoEyebrow", v)}
                                autoComplete="off"
                              />
                              <TextField
                                label="Button text"
                                value={cfg.promoButton}
                                onChange={(v) => setField("promoButton", v)}
                                autoComplete="off"
                              />
                            </InlineGrid>
                            <TextField
                              label="Callout message"
                              value={cfg.promoText}
                              onChange={(v) => setField("promoText", v)}
                              autoComplete="off"
                            />
                            <TextField
                              label="Button destination URL"
                              value={cfg.promoUrl}
                              onChange={(v) => setField("promoUrl", v)}
                              placeholder="/collections/all"
                              autoComplete="off"
                            />
                          </BlockStack>
                        )}
                      </BlockStack>

                      <Divider />

                      <BlockStack gap="300">
                        <Text as="h2" variant="headingMd">
                          Support Desk Details
                        </Text>
                        <InlineGrid columns={{ xs: 1, sm: 2 }} gap="300">
                          <TextField
                            label="Support email"
                            value={cfg.contactEmail}
                            onChange={(v) => setField("contactEmail", v)}
                            autoComplete="off"
                          />
                          <TextField
                            label="Support hours"
                            value={cfg.businessHours}
                            onChange={(v) => setField("businessHours", v)}
                            autoComplete="off"
                          />
                        </InlineGrid>
                        <TextField
                          label="Support desk note"
                          value={cfg.supportNote}
                          onChange={(v) => setField("supportNote", v)}
                          autoComplete="off"
                        />
                      </BlockStack>

                      <Divider />

                      <BlockStack gap="300">
                        <Text as="h2" variant="headingMd">
                          Trust Badges (up to 4)
                        </Text>
                        {cfg.trustBadges.map((b, i) => (
                          <Box key={i} padding="300" background="bg-surface-secondary" borderRadius="200">
                            <BlockStack gap="200">
                              <Checkbox
                                label={`Enable badge #${i + 1}`}
                                checked={b.enabled}
                                onChange={(v) => updateBadge(i, "enabled", v)}
                              />
                              <InlineGrid columns={{ xs: 1, sm: 3 }} gap="200">
                                <Select
                                  label="Icon"
                                  options={ICON_OPTIONS}
                                  value={b.icon}
                                  onChange={(v) => updateBadge(i, "icon", v)}
                                />
                                <TextField
                                  label="Title"
                                  value={b.title}
                                  onChange={(v) => updateBadge(i, "title", v)}
                                  autoComplete="off"
                                />
                                <TextField
                                  label="Subtitle"
                                  value={b.subtitle}
                                  onChange={(v) => updateBadge(i, "subtitle", v)}
                                  autoComplete="off"
                                />
                              </InlineGrid>
                            </BlockStack>
                          </Box>
                        ))}
                      </BlockStack>
                    </BlockStack>
                  )}

                  {activeTab === 2 && (
                    <BlockStack gap="500">
                      <BlockStack gap="300">
                        <Text as="h2" variant="headingMd">
                          Editorial Footer Link Columns (3)
                        </Text>
                        {cfg.columns.map((col, colIdx) => (
                          <Box key={colIdx} padding="300" background="bg-surface-secondary" borderRadius="200">
                            <BlockStack gap="200">
                              <InlineStack align="space-between" blockAlign="center">
                                <Text as="h3" variant="headingSm">
                                  Column {colIdx + 1}
                                </Text>
                                <Button
                                  size="slim"
                                  onClick={() => addColumnLink(colIdx)}
                                  disabled={col.links.length >= 8}
                                >
                                  Add link
                                </Button>
                              </InlineStack>
                              <TextField
                                label="Heading"
                                value={col.title}
                                onChange={(v) => updateColumnTitle(colIdx, v)}
                                autoComplete="off"
                              />
                              {col.links.map((lnk, linkIdx) => (
                                <InlineGrid key={linkIdx} columns={{ xs: 1, sm: 6 }} gap="150">
                                  <div style={{ gridColumn: "span 2" }}>
                                    <TextField
                                      label="Label"
                                      labelHidden
                                      placeholder="Label"
                                      value={lnk.label}
                                      onChange={(v) => updateColumnLink(colIdx, linkIdx, "label", v)}
                                      autoComplete="off"
                                    />
                                  </div>
                                  <div style={{ gridColumn: "span 2" }}>
                                    <TextField
                                      label="URL"
                                      labelHidden
                                      placeholder="/collections/all"
                                      value={lnk.url}
                                      onChange={(v) => updateColumnLink(colIdx, linkIdx, "url", v)}
                                      autoComplete="off"
                                    />
                                  </div>
                                  <ButtonGroup>
                                    <Button
                                      size="slim"
                                      disabled={linkIdx === 0}
                                      onClick={() => moveColumnLink(colIdx, linkIdx, -1)}
                                    >
                                      ↑
                                    </Button>
                                    <Button
                                      size="slim"
                                      disabled={linkIdx === col.links.length - 1}
                                      onClick={() => moveColumnLink(colIdx, linkIdx, 1)}
                                    >
                                      ↓
                                    </Button>
                                  </ButtonGroup>
                                  <Button
                                    variant="plain"
                                    tone="critical"
                                    onClick={() => removeColumnLink(colIdx, linkIdx)}
                                  >
                                    Remove
                                  </Button>
                                </InlineGrid>
                              ))}
                            </BlockStack>
                          </Box>
                        ))}
                      </BlockStack>

                      <Divider />

                      <BlockStack gap="300">
                        <InlineStack align="space-between" blockAlign="center">
                          <Text as="h2" variant="headingMd">
                            Minimal Wordmark Links
                          </Text>
                          <Button
                            size="slim"
                            onClick={addMinimalLink}
                            disabled={cfg.minimalLinks.length >= 8}
                          >
                            Add link
                          </Button>
                        </InlineStack>
                        {cfg.minimalLinks.map((lnk, idx) => (
                          <InlineGrid key={idx} columns={{ xs: 1, sm: 6 }} gap="150">
                            <div style={{ gridColumn: "span 2" }}>
                              <TextField
                                label="Label"
                                labelHidden
                                value={lnk.label}
                                onChange={(v) => updateMinimalLink(idx, "label", v)}
                                autoComplete="off"
                              />
                            </div>
                            <div style={{ gridColumn: "span 2" }}>
                              <TextField
                                label="URL"
                                labelHidden
                                value={lnk.url}
                                onChange={(v) => updateMinimalLink(idx, "url", v)}
                                autoComplete="off"
                              />
                            </div>
                            <ButtonGroup>
                              <Button size="slim" disabled={idx === 0} onClick={() => moveMinimalLink(idx, -1)}>
                                ↑
                              </Button>
                              <Button
                                size="slim"
                                disabled={idx === cfg.minimalLinks.length - 1}
                                onClick={() => moveMinimalLink(idx, 1)}
                              >
                                ↓
                              </Button>
                            </ButtonGroup>
                            <Button variant="plain" tone="critical" onClick={() => removeMinimalLink(idx)}>
                              Remove
                            </Button>
                          </InlineGrid>
                        ))}
                      </BlockStack>

                      <Divider />

                      <BlockStack gap="300">
                        <Text as="h2" variant="headingMd">
                          Social Profiles (only filled URLs appear)
                        </Text>
                        <InlineGrid columns={{ xs: 1, sm: 2 }} gap="300">
                          <TextField label="Instagram" placeholder="https://instagram.com/..." value={cfg.socials.instagram} onChange={(v) => setSocial("instagram", v)} autoComplete="off" />
                          <TextField label="TikTok" placeholder="https://tiktok.com/@..." value={cfg.socials.tiktok} onChange={(v) => setSocial("tiktok", v)} autoComplete="off" />
                          <TextField label="Facebook" placeholder="https://facebook.com/..." value={cfg.socials.facebook} onChange={(v) => setSocial("facebook", v)} autoComplete="off" />
                          <TextField label="YouTube" placeholder="https://youtube.com/@..." value={cfg.socials.youtube} onChange={(v) => setSocial("youtube", v)} autoComplete="off" />
                          <TextField label="X (Twitter)" placeholder="https://x.com/..." value={cfg.socials.x} onChange={(v) => setSocial("x", v)} autoComplete="off" />
                        </InlineGrid>
                      </BlockStack>
                    </BlockStack>
                  )}
                </Box>
              </Tabs>
            </Card>
          </Layout.Section>

          {/* 右侧固定实时预览 */}
          <Layout.Section variant="oneThird">
            <div style={{ position: "sticky", top: "16px" }}>
              <BlockStack gap="400">
                <Card>
                  <BlockStack gap="300">
                    <InlineStack align="space-between" blockAlign="center">
                      <Text as="h2" variant="headingMd">
                        Live Preview
                      </Text>
                      <ButtonGroup variant="segmented">
                        <Button size="slim" pressed={previewMode === "desktop"} onClick={() => setPreviewMode("desktop")}>
                          Desktop
                        </Button>
                        <Button size="slim" pressed={previewMode === "mobile"} onClick={() => setPreviewMode("mobile")}>
                          Mobile
                        </Button>
                      </ButtonGroup>
                    </InlineStack>
                    <LivePreview cfg={cfg} shopName={shopName} mode={previewMode} />
                    <Text as="p" variant="bodySm" tone="subdued">
                      Live storefront payment badges automatically reflect the store&apos;s active checkout methods.
                    </Text>
                  </BlockStack>
                </Card>

                <Card>
                  <BlockStack gap="200">
                    <Text as="h2" variant="headingMd">
                      Theme Setup
                    </Text>
                    <Text as="p" variant="bodySm">
                      1. Open <strong>Online Store → Themes → Customize</strong>.
                    </Text>
                    <Text as="p" variant="bodySm">
                      2. Add section → <strong>Apps → FootCraft Studio</strong> near the bottom of your layout.
                    </Text>
                    <Text as="p" variant="bodySm">
                      3. Stack two blocks freely by setting <strong>Template override</strong> and <strong>Palette override</strong> inside the block panel.
                    </Text>
                  </BlockStack>
                </Card>
              </BlockStack>
            </div>
          </Layout.Section>
        </Layout>
      </BlockStack>
    </Page>
  );
}
