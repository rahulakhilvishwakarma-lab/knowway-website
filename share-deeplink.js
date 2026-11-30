(function () {
  "use strict";

  var PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.knowway.india";
  var APP_PACKAGE = "com.knowway.india";
  var params = new URLSearchParams(window.location.search);
  var pathname = window.location.pathname.replace(/\/+$/, "") || "/";
  var share = null;

  function firstValue(keys) {
    for (var i = 0; i < keys.length; i += 1) {
      var value = params.get(keys[i]);
      if (value && value.trim()) return value.trim();
    }
    return "";
  }

  var placeId = firstValue(["place", "spot"]);
  var routeToken = firstValue(["route"]);
  var itineraryToken = firstValue(["itinerary"]);
  var weekendToken = firstValue(["weekendTrip", "weekend_trip"]);

  var pathMatch = pathname.match(/^\/(place|route|itinerary|trail|weekend-trip)\/([^/]+)$/i);
  if (pathMatch) {
    var pathType = pathMatch[1].toLowerCase();
    var pathToken = decodeURIComponent(pathMatch[2]);
    if (pathType === "place") placeId = placeId || pathToken;
    else if (pathType === "route") routeToken = routeToken || pathToken;
    else if (pathType === "itinerary") itineraryToken = itineraryToken || pathToken;
    else weekendToken = weekendToken || pathToken;
  }

  if (placeId) share = { type: "Place", token: placeId };
  else if (routeToken) share = { type: "Route", token: routeToken };
  else if (itineraryToken) share = { type: "Itinerary", token: itineraryToken };
  else if (weekendToken) share = { type: "Weekend Trail", token: weekendToken };

  if (!share || document.querySelector("[data-knowway-share-fallback]")) return;

  var originalUrl = window.location.href;
  var intentUrl = "intent://" + window.location.host + window.location.pathname +
    window.location.search + "#Intent;scheme=https;package=" + APP_PACKAGE +
    ";S.browser_fallback_url=" + encodeURIComponent(PLAY_STORE_URL) + ";end";

  var panel = document.createElement("section");
  panel.className = "kw-share-fallback";
  panel.setAttribute("data-knowway-share-fallback", "true");
  panel.setAttribute("aria-labelledby", "kw-share-title");
  panel.innerHTML =
    '<div class="kw-share-copy">' +
      '<span class="kw-share-eyebrow">SHARED WITH YOU ON KNOWWAY</span>' +
      '<h2 id="kw-share-title">Someone shared a ' + share.type + '</h2>' +
      '<p>Open this link in the KnowWay app for the full shared travel details.</p>' +
      '<span class="kw-share-reference"></span>' +
    '</div>' +
    '<div class="kw-share-actions">' +
      '<a class="kw-share-open" rel="nofollow">Open in KnowWay</a>' +
      '<a class="kw-share-install" target="_blank" rel="noopener noreferrer">Get the app</a>' +
    '</div>' +
    '<button class="kw-share-dismiss" type="button" aria-label="Dismiss shared link message">×</button>';

  panel.querySelector(".kw-share-reference").textContent = "Shared reference: " + share.token;
  panel.querySelector(".kw-share-open").href = intentUrl;
  panel.querySelector(".kw-share-install").href = PLAY_STORE_URL;
  panel.querySelector(".kw-share-dismiss").addEventListener("click", function () {
    panel.remove();
  });

  var main = document.querySelector("main");
  if (main) main.insertBefore(panel, main.firstChild);
  else document.body.insertBefore(panel, document.body.firstChild);

  // Keep the original URL intact so the exact share payload remains available to the app.
  panel.setAttribute("data-shared-url", originalUrl);
}());
