/* KnowWay shared-link fallback.
 * Installed Android app: verified Android App Links must open the app directly,
 * before this website is loaded.
 * Android without the app: silently send the shared link to Google Play.
 * Social crawlers are handled server-side and must never be redirected.
 */
(function () {
  'use strict';

  var APP_PACKAGE = 'com.knowway.india';
  var PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=' + APP_PACKAGE;
  var ALLOWED_HOSTS = ['knowway.in', 'www.knowway.in'];
  var TARGET_KEYS = ['place', 'spot', 'itinerary', 'route', 'weekendTrip', 'weekend_trip'];

  function hasSharedTarget(url) {
    var host = (url.hostname || '').toLowerCase();
    if (ALLOWED_HOSTS.indexOf(host) === -1 || url.protocol !== 'https:') return false;

    if (/^\/(place|places|spot|attraction|itinerary|route|routes|weekend|weekend-trip|weekend-trail|trail|trails)\/[^/]+\/?$/i.test(url.pathname)) {
      return true;
    }

    for (var i = 0; i < TARGET_KEYS.length; i += 1) {
      var value = url.searchParams.get(TARGET_KEYS[i]);
      if (value && value.trim()) return true;
    }
    return false;
  }

  function init() {
    var url;
    try { url = new URL(window.location.href); }
    catch (_) { return; }

    if (!hasSharedTarget(url)) return;

    // Do not interfere with WhatsApp/Facebook/Telegram preview crawlers.
    var ua = navigator.userAgent || '';
    if (/WhatsApp|TelegramBot|facebookexternalhit|Facebot|Twitterbot|Slackbot|Discordbot|LinkedInBot|SkypeUriPreview|Pinterest|Google-InspectionTool/i.test(ua)) {
      return;
    }

    // With a verified App Link, Android launches KnowWay before this page.
    // Reaching this page on Android therefore means the app is not installed
    // or App Links are not available; avoid any intermediate choice screen.
    if (/Android/i.test(ua)) {
      window.location.replace(PLAY_STORE_URL);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
}());
