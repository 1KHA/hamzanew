/**
 * Feature flags for temporarily hiding sections of the site.
 *
 * Nothing is deleted — the pages, components and API routes all still exist and
 * keep compiling. A disabled section is simply unreachable: its entry points are
 * not rendered, and the middleware redirects its routes to the home page so a
 * typed or bookmarked URL does not expose it either.
 *
 * To bring the section back, flip the flag below to `true`. That is the only
 * change required.
 */

/** Registration, login and booking — hidden temporarily. */
export const AUTH_AND_BOOKING_ENABLED = false;

/**
 * Route prefixes gated by the flag above.
 *
 * `/profile` is included because it is only reachable once signed in, and
 * `/test-takers/booking` because booking requires an account.
 */
export const AUTH_AND_BOOKING_ROUTES = [
  "/sign-in",
  "/sign-up",
  "/forgot-password",
  "/activate-account",
  "/profile",
  "/test-takers/booking",
  // The centre list exists to start a booking, so it goes with the flow.
  "/test-takers/test-centers",
];

/**
 * The two research sub-pages — hidden temporarily:
 *   الأبحاث ← أحدث الأبحاث        → /research-library
 *   الأبحاث ← التقارير والإحصائيات → /statistics-and-reports
 *
 * The parent "الأبحاث" menu stays, since معمل الأبحاث and طلب خدمة بحثية are
 * still live under it.
 */
export const RESEARCH_PAGES_ENABLED = false;

export const RESEARCH_PAGES_ROUTES = [
  "/research-library",
  "/statistics-and-reports",
];

/**
 * Site-wide search ("ابدأ بحثك هنا") — hidden temporarily.
 *
 * Not a research page: it searches the whole site. It is still backed by 12
 * placeholder entries in _data/searchResultsData.ts whose links point at
 * /articles/* and /events/*, routes that do not exist — so every result is a
 * dead link until the search is wired to real content.
 */
export const SITE_SEARCH_ENABLED = false;

export const SITE_SEARCH_ROUTES = ["/search"];

/**
 * الأخبار ← آخر الأخبار (/news/latest) — hidden temporarily.
 *
 * Only this sub-page: the news listing at /news stays live, as do the article
 * detail pages under /news/details/*.
 */
export const LATEST_NEWS_ENABLED = false;

export const LATEST_NEWS_ROUTES = ["/news/latest"];

/**
 * المختبرون ← اكتشف اختبارات همزة (/test-takers/discover-hamza-tests) — hidden
 * temporarily.
 *
 * Only this sub-page. The rest of the المختبرون menu stays live, as does the
 * same "هل أنت مستعد" CTA that this page shares with the test-type pages.
 */
export const DISCOVER_TESTS_ENABLED = false;

export const DISCOVER_TESTS_ROUTES = ["/test-takers/discover-hamza-tests"];

/* ── Page-level UI sections (not routes) ──────────────────────────────── */

/**
 * Both "last modified" displays — hidden temporarily:
 *   "آخر تعديل للصفحة: …" — the bar above the footer
 *   "آخر تعديل للموقع: …"  — the line inside the footer copyright block
 */
export const LAST_MODIFIED_ENABLED = false;

/**
 * "الشروط و الأحكام" and "الأسئلة الشائعة" in the footer bottom bar — hidden
 * temporarily. The /terms-and-conditions and /faq pages stay reachable; only
 * these two footer entry points are withheld. "خريطة الموقع" is unaffected.
 */
export const FOOTER_TERMS_AND_FAQ_ENABLED = false;

/**
 * /about/institutions-and-countries-that-accept-the-hamza — the two resource
 * cards ("إحصائيات الاختبارات", "احصل على النتائج التي تستحقها") and the closing
 * CTA ("هل أنت مستعد للانضمام إلينا؟") — hidden temporarily. The institution
 * logo grid above them stays. Note the CTA button pointed at /sign-in, which is
 * itself switched off, so it was already a dead end.
 */
export const INSTITUTIONS_RESOURCES_AND_CTA_ENABLED = false;

/**
 * The help line under the certificate-number field on /hamza-org
 * ("ادخل رقم الشهادة للتحقق من موثوقية الشهادة واعتمادها") — hidden temporarily.
 *
 * The field, its label and the تحقق من الشهادة button all stay. The input's
 * aria-describedby pointed at this text, so it is dropped with it rather than
 * left dangling; the field keeps its aria-label either way.
 */
export const HAMZA_ORG_VERIFY_HELP_ENABLED = false;

/**
 * The "المشاركة الشبكية" card in the /about card grid — hidden temporarily.
 *
 * Only this entry point. /e-participation itself stays live and reachable from
 * the footer and the sitemap, so this is not a route flag.
 */
export const ABOUT_EPARTICIPATION_CARD_ENABLED = false;

/** "هل كانت الصفحة مفيدة؟ / 100% من المستخدمين قالوا نعم" — hidden temporarily. */
export const PAGE_FEEDBACK_ENABLED = false;

/**
 * "موقع حكومي مسجل لدى هيئة الحكومة الرقمية" badge, its "كيف تتحقق" toggle and
 * the verification panel — hidden temporarily.
 *
 * Only the badge is hidden, not the bar it sits in: the language switcher
 * (عربي / English) shares that row and is the sole way to change language on
 * desktop, so the bar itself must stay.
 */
export const DGA_BADGE_ENABLED = false;

/**
 * "اقرأ المزيد" button on the home page news cards — hidden temporarily.
 *
 * The cards themselves are not clickable (only their buttons navigate), so with
 * this off a card is read-only. The "عرض الكل" button above the carousel still
 * leads to /news, which keeps the articles reachable.
 */
export const HOME_NEWS_READ_MORE_ENABLED = false;

/**
 * The "هل أنت مستعد لاختبار همزة ...؟" call-to-action section and its
 * "التحضير للاختبار" button — hidden temporarily on the three test-type pages:
 *   /types-of-tests/hamza-general-test
 *   /types-of-tests/hamza-placement-test
 *   /types-of-tests/hamza-vocabulary-test
 *
 * The same section on /types-of-tests/hamza-academic-test,
 * /test-takers/discover-hamza-tests and /test-takers/test-mechanism is NOT
 * covered by this flag and stays visible.
 */
export const TEST_TYPE_CTA_ENABLED = false;

/**
 * The "قارن بين اختبارات همزة" heading and its description paragraph on
 * /types-of-tests — hidden temporarily.
 *
 * Only those two lines: the comparison cards below them stay. Because that
 * heading is the page's only <h1> and the <section> was labelled by it, page.tsx
 * falls back to an aria-label while this is off, so the section keeps an
 * accessible name.
 */
export const TYPES_OF_TESTS_HEADING_ENABLED = false;

/** Every route prefix that is switched off right now. */
function hiddenRoutes(): string[] {
  return [
    ...(AUTH_AND_BOOKING_ENABLED ? [] : AUTH_AND_BOOKING_ROUTES),
    ...(RESEARCH_PAGES_ENABLED ? [] : RESEARCH_PAGES_ROUTES),
    ...(SITE_SEARCH_ENABLED ? [] : SITE_SEARCH_ROUTES),
    ...(LATEST_NEWS_ENABLED ? [] : LATEST_NEWS_ROUTES),
    ...(DISCOVER_TESTS_ENABLED ? [] : DISCOVER_TESTS_ROUTES),
  ];
}

/**
 * True when `path` belongs to a section that is currently switched off.
 *
 * Matches the route itself and anything nested under it, but not a longer
 * sibling name — "/profile" hides "/profile/tests" and not "/profiles".
 */
export function isHiddenRoute(path: string): boolean {
  return hiddenRoutes().some(
    (route) => path === route || path.startsWith(`${route}/`)
  );
}
