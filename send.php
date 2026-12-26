<?php
/**
 * Бонусный приём заявок на обычном PHP-хостинге (Beget, Timeweb, Reg.ru и др.).
 *
 * ВАЖНО: сборка по умолчанию собрана с demoMode: true — в демо этот файл не вызывается.
 * Чтобы подключить реальные письма (см. README-HOSTING-RU.md, раздел «Как включить заявки на почту»):
 * 1) Укажите ниже вашу почту $TO_EMAIL и почту для отправителя $FROM_EMAIL на вашем домене.
 * 2) В src/config/company.ts поставьте commercial.demoMode = false и leadWebhookUrl = './send.php'.
 * 3) Выполните npm run build и загрузите новый dist/index.html рядом с этим send.php в public_html.
 */

header('Content-Type: application/json; charset=utf-8');

// Безопасность: без паролей и секретов в коде.
$TO_EMAIL = 'your-email@example.com';     // <-- ЗАМЕНИТЕ на почту получателя заявок
$FROM_EMAIL = '';                         // <-- Укажите no-reply@вашдомен.ru (или оставьте пустым — скрипт подставит домен автоматически)

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Метод должен быть POST'], JSON_UNESCAPED_UNICODE);
    exit;
}

$raw = file_get_contents('php://input');
$data = json_decode($raw ?: '', true);

if (!is_array($data) || !isset($data['text']) || !is_string($data['text'])) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Неверный формат данных'], JSON_UNESCAPED_UNICODE);
    exit;
}

$text = trim($data['text']);
if (mb_strlen($text, 'UTF-8') < 10 || mb_strlen($text, 'UTF-8') > 12000) {
    http_response_code(422);
    echo json_encode(['ok' => false, 'error' => 'Некорректная длина сообщения'], JSON_UNESCAPED_UNICODE);
    exit;
}

// Простая защита от спам-роботов (признаки HTML-ссылок и слишком много вложений).
if (stripos($text, 'bcc:') !== false || stripos($text, '<script') !== false) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Запрещённые символы'], JSON_UNESCAPED_UNICODE);
    exit;
}

$host = isset($_SERVER['HTTP_HOST']) ? preg_replace('/[^a-z0-9\.\-]/i', '', $_SERVER['HTTP_HOST']) : 'localhost';
if ($FROM_EMAIL === '') {
    $FROM_EMAIL = 'no-reply@' . ($host !== '' ? $host : 'localhost');
}

$subject = '=?UTF-8?B?' . base64_encode('Заявка с сайта — ' . $host) . '?=';
$headers = "From: " . $FROM_EMAIL . "\r\n" .
           "MIME-Version: 1.0\r\n" .
           "Content-Type: text/plain; charset=UTF-8\r\n";

$sent = @mail($TO_EMAIL, $subject, $text, $headers, '-f' . $FROM_EMAIL);
if (!$sent) {
    // Не говорим, что письмо ушло, если функция mail() вернула ошибку — фронтенд покажет честное «Не доставлено».
    $sent = @mail($TO_EMAIL, $subject, $text, $headers);
}
if (!$sent) {
    http_response_code(502);
    echo json_encode(['ok' => false, 'error' => 'Почтовый сервер хостинга вернул ошибку'], JSON_UNESCAPED_UNICODE);
    exit;
}

http_response_code(200);
echo json_encode(['ok' => true], JSON_UNESCAPED_UNICODE);
