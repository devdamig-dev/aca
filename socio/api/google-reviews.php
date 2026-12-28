<?php
declare(strict_types=1);

// Sede Central del Automóvil Club Argentino, Av. del Libertador 1850, CABA.
const ACA_PLACE_ID = 'ChIJc8-0_WG1vJURlPXyIQVjZdw';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: private, no-store');
header('Cross-Origin-Resource-Policy: same-origin');
header('X-Content-Type-Options: nosniff');

function unavailable(int $status): void
{
    http_response_code($status);
    echo '{"reviews":[]}';
    exit;
}

// El cliente nunca elige la ficha, la URL ni los campos facturables.
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    header('Allow: GET');
    unavailable(405);
}
if (($_SERVER['QUERY_STRING'] ?? '') !== '' || !empty($_SERVER['PATH_INFO'])) {
    unavailable(400);
}
if (($_SERVER['HTTP_SEC_FETCH_SITE'] ?? 'same-origin') !== 'same-origin'
    || stripos($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json') === false) {
    unavailable(403);
}

$configPath = dirname(__DIR__) . '/config.php';
if (!is_file($configPath) || ((require $configPath)['mostrar_resenas'] ?? false) !== true) {
    unavailable(503);
}
$key = trim((string) getenv('ACA_GOOGLE_PLACES_API_KEY'));
if ($key === '' || preg_match('/[\r\n]/', $key) || !extension_loaded('curl')) {
    unavailable(503);
}

$url = 'https://places.googleapis.com/v1/places/' . ACA_PLACE_ID . '?languageCode=es&regionCode=AR';
$request = curl_init($url);
if ($request === false || !curl_setopt_array($request, [
    CURLOPT_HTTPHEADER => [
        'X-Goog-Api-Key: ' . $key,
        'X-Goog-FieldMask: id,reviews,attributions,googleMapsLinks.reviewsUri',
    ],
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_FOLLOWLOCATION => false,
    CURLOPT_CONNECTTIMEOUT_MS => 1500,
    CURLOPT_TIMEOUT_MS => 4000,
])) {
    unavailable(503);
}

$body = curl_exec($request);
if ($body === false || curl_getinfo($request, CURLINFO_HTTP_CODE) !== 200) {
    unavailable(502);
}
$place = json_decode($body, true);
if (($place['id'] ?? null) !== ACA_PLACE_ID || !is_array($place['reviews'] ?? [])) {
    unavailable(502);
}

// Mantener el orden de Google, sin filtrar por puntuación ni guardar reseñas.
$reviews = [];
foreach (array_slice($place['reviews'] ?? [], 0, 5) as $review) {
    if (is_array($review)) {
        $reviews[] = array_intersect_key($review, array_flip([
            'authorAttribution', 'rating', 'originalText', 'text',
            'relativePublishTimeDescription', 'googleMapsUri',
        ]));
    }
}
echo json_encode([
    'id' => ACA_PLACE_ID,
    'googleMapsLinks' => ['reviewsUri' => $place['googleMapsLinks']['reviewsUri'] ?? null],
    'attributions' => $place['attributions'] ?? [],
    'reviews' => $reviews,
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
