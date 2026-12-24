<?php
// Standalone HTTPS endpoint on the public site. Only the matching plugin can sign requests.
header('Cache-Control: no-store');
function finish_publish($code) {
    http_response_code($code);
    exit;
}
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') finish_publish(405);
$config = json_decode(base64_decode('BUNDLED_CONFIGURATION'), true);
$time = $_SERVER['HTTP_X_BEC_TIME'] ?? '';
$signature = base64_decode($_SERVER['HTTP_X_BEC_SIGNATURE'] ?? '', true);
if (!$signature || !ctype_digit($time) || abs(time() - (int)$time) > 300) finish_publish(403);
$body = file_get_contents('php://input', false, null, 0, 4194305);
if (!$body || strlen($body) > 4194304) finish_publish(413);
if (openssl_verify($time . '.' . $body, $signature, $config['key'], OPENSSL_ALGO_SHA256) !== 1) finish_publish(403);

$data = json_decode($body, true);
$version = $data['version'] ?? null;
if (!is_int($version) || $version < 1 || ($data['snapshot']['_version'] ?? null) !== $version) finish_publish(422);
// Keep the original JSON types, including empty objects in service overrides.
$snapshot = json_encode(json_decode($body)->snapshot, JSON_HEX_TAG | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
$files = [];
foreach ($config['shells'] as $route => $shell) {
    $markup = $data['pages'][$route] ?? null;
    if (!is_string($markup) || strpos($markup, '<?') !== false) finish_publish(422);
    $split = strpos($markup, '<a href="#main-content"');
    if (!$split || strpos($markup, '<main') === false || strpos($markup, '<title>') === false) finish_publish(422);
    $files[$shell['file']] = $shell['prefix'] . substr($markup, 0, $split) . $shell['middle']
        . '<script id="bec-snapshot" type="application/json">' . $snapshot . '</script>'
        . '<div id="root" data-revision="' . $version . '" data-route="' . $route . '">'
        . substr($markup, $split) . '</div>' . $shell['suffix'];
}

// Serialize overlapping saves. Commit the homepage last as the revision marker.
$lock = fopen(__FILE__, 'r');
if (!$lock || !flock($lock, LOCK_EX)) finish_publish(503);
$home = file_get_contents(__DIR__ . '/index.html');
if (!$home) finish_publish(503);
if (preg_match('/id="root" data-revision="([0-9]+)"/', $home, $match)) {
    if ((int)$match[1] > $version) finish_publish(409);
    if ((int)$match[1] === $version) finish_publish(204);
}
$pending = [];
try {
    foreach (array_reverse($files, true) as $file => $html) {
        $path = __DIR__ . '/' . $file;
        $tmp = tempnam(dirname($path), '.bec-');
        if (!$tmp) throw new RuntimeException();
        $pending[$path] = $tmp;
        if (dirname($tmp) !== dirname($path) || file_put_contents($tmp, $html) !== strlen($html) || !chmod($tmp, 0644)) {
            throw new RuntimeException();
        }
    }
    foreach ($pending as $path => $tmp) {
        if (!rename($tmp, $path)) throw new RuntimeException();
        unset($pending[$path]);
    }
    http_response_code(204);
} catch (Throwable $error) {
    http_response_code(503);
} finally {
    foreach ($pending as $tmp) if (is_file($tmp)) unlink($tmp);
    flock($lock, LOCK_UN);
    fclose($lock);
}
