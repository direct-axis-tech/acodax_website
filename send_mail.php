<?php
/**
 * Acodax Mail Handler
 * ─────────────────────────────────────────────────────────────
 * Handles form submissions from contact.html and partner.html.
 * Sends via SMTP (STARTTLS + AUTH PLAIN or LOGIN) using a minimal
 * built-in client — no external libraries required.
 *
 * SETUP (.env next to this file, never committed):
 *   Any SMTP server:  SMTP_HOST, SMTP_PORT (587), SMTP_USER, SMTP_PASS,
 *                     MAIL_FROM, MAIL_FROM_NAME (optional), MAIL_TO
 *   Gmail (old setup, still works when SMTP_* are not set):
 *                     GMAIL_USER and GMAIL_APP_KEY (Gmail App Password,
 *                     from https://myaccount.google.com/apppasswords)
 * ─────────────────────────────────────────────────────────────
 */

header('Content-Type: application/json');

// The forms post from this same site, so no cross-origin (CORS) access is granted.
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); echo json_encode(['success'=>false,'message'=>'Method not allowed']); exit; }

// Only accept submissions sent from this website's own pages.
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$siteHost = preg_replace('/:\d+$/', '', (string) ($_SERVER['HTTP_HOST'] ?? ''));
if ($origin !== '' && strcasecmp((string) parse_url($origin, PHP_URL_HOST), $siteHost) !== 0) {
    http_response_code(403);
    echo json_encode(['success'=>false,'message'=>'Forbidden']);
    exit;
}

// ── Load .env ─────────────────────────────────────────────────
$env = [];
$envFile = __DIR__ . '/.env';
if (file_exists($envFile)) {
    foreach (file($envFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {
        if (strpos(trim($line), '#') === 0 || strpos($line, '=') === false) continue;
        [$key, $val] = explode('=', $line, 2);
        $env[trim($key)] = trim($val);
    }
}

// SMTP_* settings win; without them the original Gmail settings are used unchanged.
$useGmail  = ($env['SMTP_HOST'] ?? '') === '';
$smtpHost  = $useGmail ? 'smtp.gmail.com' : $env['SMTP_HOST'];
$smtpPort  = (int) ($env['SMTP_PORT'] ?? 587) ?: 587;
$smtpUser  = $useGmail ? ($env['GMAIL_USER'] ?? '') : ($env['SMTP_USER'] ?? '');
$smtpPass  = $useGmail ? str_replace(' ', '', $env['GMAIL_APP_KEY'] ?? '') : ($env['SMTP_PASS'] ?? '');
$fromEmail = $env['MAIL_FROM'] ?? ($useGmail ? $smtpUser : '');
$fromName  = $env['MAIL_FROM_NAME'] ?? 'Acodax Website';
$recipient = $env['MAIL_TO'] ?? 'navas@directaxistech.com';

// ── Anti-spam ─────────────────────────────────────────────────
function reject($message) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => $message]);
    exit;
}

// 1. Honeypot — hidden "website" field that humans never see. Bots fill it.
//    Answer with a fake success so the bot does not learn what tripped it.
if (trim($_POST['website'] ?? '') !== '') {
    echo json_encode(['success' => true, 'message' => 'Your message has been sent successfully!']);
    exit;
}

// 2. Timing — the page stamps the load time; nobody fills a form in under 3 seconds.
$formTs = (int) ($_POST['form_ts'] ?? 0);
if ($formTs > 0 && (round(microtime(true) * 1000) - $formTs) < 3000) {
    reject('Please take a moment and try again.');
}

// 3. Cloudflare Turnstile — token from the widget is verified with Cloudflare.
//    Secret lives in .env as TURNSTILE_SECRET_KEY; fails closed when missing.
$turnstileSecret = $env['TURNSTILE_SECRET_KEY'] ?? '';
$turnstileToken  = $_POST['cf-turnstile-response'] ?? '';
$host            = $_SERVER['HTTP_HOST'] ?? '';
$isLocalHost     = (bool) preg_match('/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/', $host);

if ($turnstileSecret === '') {
    reject('Spam protection is not configured on the server (TURNSTILE_SECRET_KEY missing).');
}
// Cloudflare's published test secrets start with 1x/2x/3x and accept anything — never allow them live.
if (!$isLocalHost && preg_match('/^[123]x0+AA$/', $turnstileSecret)) {
    reject('Spam protection is still using Cloudflare TEST keys. Set real Turnstile keys.');
}
if ($turnstileToken === '') {
    reject('Please complete the verification check first.');
}

function turnstile_verify($secret, $token, $ip) {
    $url     = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
    $payload = http_build_query(['secret' => $secret, 'response' => $token, 'remoteip' => $ip]);
    $raw = false;
    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_POST           => true,
            CURLOPT_POSTFIELDS     => $payload,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT        => 10,
        ]);
        $raw = curl_exec($ch);
    }
    if ($raw === false) {
        $ctx = stream_context_create(['http' => [
            'method'  => 'POST',
            'header'  => "Content-Type: application/x-www-form-urlencoded\r\n",
            'content' => $payload,
            'timeout' => 10,
        ]]);
        $raw = @file_get_contents($url, false, $ctx);
    }
    if ($raw === false) return false;
    $data = json_decode($raw, true);
    return !empty($data['success']);
}

if (!turnstile_verify($turnstileSecret, $turnstileToken, $_SERVER['REMOTE_ADDR'] ?? '')) {
    reject('Verification failed. Please try again.');
}

// 4. Basic sanity — a real enquiry has a valid email address.
if (!filter_var($_POST['email'] ?? '', FILTER_VALIDATE_EMAIL)) {
    reject('Please enter a valid email address.');
}

// ── Sanitize helper ───────────────────────────────────────────
function clean($v) { return htmlspecialchars(strip_tags(trim($v ?? ''))); }

// ── Determine form type & build data ─────────────────────────
$formType = clean($_POST['form_type'] ?? 'contact');

if ($formType === 'partner') {
    $fields = [
        'Company Name' => clean($_POST['company_name'] ?? ''),
        'Email'        => clean($_POST['email']        ?? ''),
        'Address'      => clean($_POST['address']      ?? ''),
        'Country'      => clean($_POST['country']      ?? ''),
        'Contact No'   => clean($_POST['contact_no']   ?? ''),
        'Partner Type' => clean($_POST['partner_type'] ?? ''),
    ];
    $subject    = '🤝 New Partner Registration — ' . $fields['Company Name'];
} else {
    $fields = [
        'Name'      => clean($_POST['name']      ?? ''),
        'Company'   => clean($_POST['company']   ?? ''),
        'Email'     => clean($_POST['email']     ?? ''),
        'Phone'     => clean($_POST['phone']     ?? ''),
        'Country'   => clean($_POST['country']   ?? ''),
        'Team Size' => clean($_POST['team_size'] ?? ''),
        'Topic'     => clean($_POST['topic']     ?? ''),
        // interest may arrive as interest[] (multi-select chips) or a single string
        'Interests' => clean(is_array($_POST['interest'] ?? null) ? implode(', ', $_POST['interest']) : ($_POST['interest'] ?? '')),
        'Message'   => clean($_POST['message']   ?? ''),
    ];
    $subject    = '📩 New Contact Form — ' . $fields['Name'];
}

// Reply-To goes into a mail header: only a single valid address, never raw input
// (a line break in it would let a visitor add their own headers).
$replyEmail = filter_var(trim((string) ($_POST['email'] ?? '')), FILTER_VALIDATE_EMAIL) ?: '';

// ── Build HTML email ──────────────────────────────────────────
$rows = '';
foreach ($fields as $label => $value) {
    if ($value === '') continue;
    $rows .= "<tr><td style='padding:8px 12px;font-weight:600;color:#424245;width:140px;white-space:nowrap'>{$label}</td>"
           . "<td style='padding:8px 12px;color:#1d1d1f'>{$value}</td></tr>";
}

$bodyHtml = <<<HTML
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"/></head>
<body style="margin:0;padding:0;background:#f5f5f7;font-family:-apple-system,BlinkMacSystemFont,'Helvetica Neue',Arial,sans-serif">
  <div style="max-width:520px;margin:30px auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,.08)">
    <div style="background:linear-gradient(135deg,#0071e3,#a855f7);padding:24px 28px">
      <img src="https://acodax.com/assets/images/Acodax-logo-2.png" alt="Acodax" style="height:30px;margin-bottom:12px" onerror=""/>
      <h2 style="color:#fff;margin:0;font-size:1.2rem;font-weight:700">{$subject}</h2>
    </div>
    <div style="padding:24px 28px">
      <table style="width:100%;border-collapse:collapse">
        {$rows}
      </table>
    </div>
    <div style="background:#f5f5f7;padding:14px 28px;font-size:.78rem;color:#86868b">
      Submitted via Acodax website · <a href="https://acodax.com" style="color:#0071e3">acodax.com</a>
    </div>
  </div>
</body>
</html>
HTML;

// ── Send via SMTP (minimal built-in client, no dependencies) ──
$sent = false;
$error = '';

/**
 * Send one SMTP command (or just read a reply if $command is null) and
 * verify the reply code is one of $expectedCodes. Throws on mismatch.
 */
function smtp_expect($socket, $command, array $expectedCodes) {
    if ($command !== null) {
        fwrite($socket, $command . "\r\n");
    }
    $response = '';
    do {
        $line = fgets($socket, 515);
        if ($line === false) {
            throw new Exception('SMTP connection closed unexpectedly');
        }
        $response .= $line;
    } while (isset($line[3]) && $line[3] === '-');

    $code = (int) substr($response, 0, 3);
    if (!in_array($code, $expectedCodes, true)) {
        throw new Exception('SMTP error: ' . trim($response));
    }
    return $response;
}

function smtp_send_mail($host, $port, $username, $password, $fromEmail, $fromName, $toEmail, $toName, $subject, $htmlBody, $altBody, $replyTo) {
    $socket = @stream_socket_client("tcp://{$host}:{$port}", $errno, $errstr, 15);
    if (!$socket) {
        throw new Exception("Could not connect to {$host}:{$port} — {$errstr} ({$errno})");
    }
    stream_set_timeout($socket, 15);

    $localHost = gethostname() ?: 'localhost';

    smtp_expect($socket, null, [220]);
    smtp_expect($socket, "EHLO {$localHost}", [250]);
    smtp_expect($socket, 'STARTTLS', [220]);

    if (!@stream_socket_enable_crypto($socket, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) {
        throw new Exception('TLS handshake with SMTP server failed');
    }

    $ehlo = smtp_expect($socket, "EHLO {$localHost}", [250]);

    // Use AUTH PLAIN when the server offers it (OCI Email Delivery supports only
    // PLAIN; Gmail supports both), otherwise fall back to AUTH LOGIN.
    if (preg_match('/^250[ -]AUTH[ =][^\r\n]*\bPLAIN\b/mi', $ehlo)) {
        smtp_expect($socket, 'AUTH PLAIN ' . base64_encode("\0" . $username . "\0" . $password), [235]);
    } else {
        smtp_expect($socket, 'AUTH LOGIN', [334]);
        smtp_expect($socket, base64_encode($username), [334]);
        smtp_expect($socket, base64_encode($password), [235]);
    }

    smtp_expect($socket, "MAIL FROM:<{$fromEmail}>", [250]);
    smtp_expect($socket, "RCPT TO:<{$toEmail}>", [250, 251]);
    smtp_expect($socket, 'DATA', [354]);

    $boundary = 'acodax-' . bin2hex(random_bytes(12));

    $headers   = [];
    $headers[] = 'Date: ' . date('r');
    $headers[] = 'To: ' . ($toName !== '' ? "{$toName} <{$toEmail}>" : $toEmail);
    $headers[] = 'From: ' . ($fromName !== '' ? "{$fromName} <{$fromEmail}>" : $fromEmail);
    if (!empty($replyTo)) {
        $headers[] = "Reply-To: {$replyTo}";
    }
    $headers[] = 'Subject: =?UTF-8?B?' . base64_encode($subject) . '?=';
    $headers[] = 'Message-ID: <' . bin2hex(random_bytes(16)) . '@' . preg_replace('/^.*@/', '', $fromEmail) . '>';
    $headers[] = 'MIME-Version: 1.0';
    $headers[] = "Content-Type: multipart/alternative; boundary=\"{$boundary}\"";

    $message  = implode("\r\n", $headers) . "\r\n\r\n";
    $message .= "--{$boundary}\r\n";
    $message .= "Content-Type: text/plain; charset=UTF-8\r\n";
    $message .= "Content-Transfer-Encoding: base64\r\n\r\n";
    $message .= chunk_split(base64_encode($altBody));
    $message .= "--{$boundary}\r\n";
    $message .= "Content-Type: text/html; charset=UTF-8\r\n";
    $message .= "Content-Transfer-Encoding: base64\r\n\r\n";
    $message .= chunk_split(base64_encode($htmlBody));
    $message .= "--{$boundary}--\r\n";

    // Dot-stuff any line that begins with '.' per RFC 5321
    $message = preg_replace('/^\./m', '..', $message);

    fwrite($socket, $message);
    smtp_expect($socket, '.', [250]);

    smtp_expect($socket, 'QUIT', [221]);
    fclose($socket);

    return true;
}

try {
    if ($smtpUser === '' || $smtpPass === '' || $fromEmail === '') {
        throw new Exception('Mail settings missing in .env (SMTP_USER / SMTP_PASS / MAIL_FROM, or GMAIL_USER / GMAIL_APP_KEY)');
    }
    smtp_send_mail(
        $smtpHost,
        $smtpPort,
        $smtpUser,
        $smtpPass,
        $fromEmail,
        $fromName,
        $recipient,
        'Direct Axis Tech',
        $subject,
        $bodyHtml,
        strip_tags(str_replace(['<td', '<tr'], ["\n<td", "\n<tr"], $bodyHtml)),
        $replyEmail
    );
    $sent = true;
} catch (\Exception $e) {
    $error = $e->getMessage();
    // Details go to the server's PHP error log only, never to the visitor.
    error_log('acodax send_mail.php: ' . $error);
}

echo json_encode([
    'success' => $sent,
    'message' => $sent ? 'Your message has been sent successfully!' : 'Sorry, your message could not be sent. Please try again later or email us directly.',
]);
