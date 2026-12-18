/* KnowWay shared-link web fallback.
 * Android App Links open the installed app before this page is shown.
 * This script provides a browser fallback when the app is not installed
 * or the link is opened in a browser that does not hand it to Android.
 */
(function () {
  'use strict';

  var APP_PACKAGE = 'com.knowway.india';
  var PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=' + APP_PACKAGE;
  var ALLOWED_HOSTS = ['knowway.in', 'www.knowway.in'];
  var PARAMETER_KEYS = {
    place: ['place', 'spot'],
    route: ['route'],
    itinerary: ['itinerary'],
    trail: ['weekendTrip', 'weekend_trip']
  };

  function decodeSegment(value) {
    try { return decodeURIComponent(value); } catch (_) { return value; }
  }

  function findSharedTarget(url) {
    var host = (url.hostname || '').toLowerCase();
    if (ALLOWED_HOSTS.indexOf(host) === -1 || url.protocol !== 'https:') return null;

    var path = url.pathname.replace(/\\/+$/, '') || '/';
    var pathMatch = path.match(/^\\/(place|route|itinerary|trail|weekend-trip)\\/([^/]+)$/i);
    if (pathMatch) {
      var pathType = pathMatch[1].toLowerCase();
      return {
        type: pathType === 'weekend-trip' ? 'trail' : pathType,
        token: decodeSegment(pathMatch[2])
      };
    }

    var params = url.searchParams;
    var order = ['place', 'route', 'itinerary', 'trail'];
    for (var i = 0; i < order.length; i += 1) {
      var type = order[i];
      var keys = PARAMETER_KEYS[type];
      for (var j = 0; j < keys.length; j += 1) {
        var token = params.get(keys[j]);
        if (token && token.trim()) return { type: type, token: token.trim() };
      }
    }
    return null;
  }

  function labelFor(type) {
    return ({ place: 'Place', route: 'Route', itinerary: 'Itinerary', trail: 'Weekend Trail' })[type] || 'Shared trip';
  }

  function makeIntentUrl(originalUrl) {
    var url = new URL(originalUrl);
    var fallback = PLAY_STORE_URL;
    return 'intent://' + url.host + url.pathname + url.search + url.hash +
      '#Intent;scheme=https;package=' + APP_PACKAGE +
      ';S.browser_fallback_url=' + encodeURIComponent(fallback) + ';end';
  }

  function createBanner(target, originalUrl) {
    if (document.getElementById('knowway-share-fallback')) return;

    var banner = document.createElement('section');
    banner.id = 'knowway-share-fallback';
    banner.className = 'kw-share-fallback';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Shared KnowWay content');

    var content = document.createElement('div');
    content.className = 'kw-share-fallback__content';

    var eyebrow = document.createElement('p');
    eyebrow.className = 'kw-share-fallback__eyebrow';
    eyebrow.textContent = 'SHARED WITH YOU ON KNOWWAY';

    var heading = document.createElement('h2');
    heading.textContent = labelFor(target.type) + ' shared with you';

    var description = document.createElement('p');
    description.textContent = 'Open this link in the KnowWay app to view the shared ' + labelFor(target.type).toLowerCase() + ' and its full details.';

    var actions = document.createElement('div');
    actions.className = 'kw-share-fallback__actions';

    var openLink = document.createElement('a');
    openLink.className = 'kw-share-fallback__button kw-share-fallback__button--primary';
    openLink.href = makeIntentUrl(originalUrl);
    openLink.textContent = 'Open in KnowWay';
    openLink.setAttribute('aria-label', 'Open this shared ' + labelFor(target.type) + ' in KnowWay');

    var installLink = document.createElement('a');
    installLink.className = 'kw-share-fallback__button kw-share-fallback__button--secondary';
    installLink.href = PLAY_STORE_URL;
    installLink.textContent = 'Get the Android app';
    installLink.rel = 'noopener';

    var continueLink = document.createElement('a');
    continueLink.className = 'kw-share-fallback__continue';
    continueLink.href = '#home';
    continueLink.textContent = 'Continue to KnowWay website';
    continueLink.addEventListener('click', function () {
      banner.hidden = true;
    });

    var close = document.createElement('button');
    close.className = 'kw-share-fallback__close';
    close.type = 'button';
    close.textContent = '×';
    close.setAttribute('aria-label', 'Dismiss shared link notice');
    close.addEventListener('click', function () { banner.remove(); });

    actions.appendChild(openLink);
    actions.appendChild(installLink);
    content.appendChild(eyebrow);
    content.appendChild(heading);
    content.appendChild(description);
    content.appendChild(actions);
    content.appendChild(continueLink);
    banner.appendChild(content);
    banner.appendChild(close);

    var main = document.querySelector('main');
    if (main) main.insertBefore(banner, main.firstChild);
    else document.body.insertBefore(banner, document.body.firstChild);
  }

  function init() {
    var target;
    try { target = findSharedTarget(new URL(window.location.href)); }
    catch (_) { return; }
    if (!target || !target.token) return;
    createBanner(target, window.location.href);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
}());
