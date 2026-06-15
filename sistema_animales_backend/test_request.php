<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$request = Illuminate\Http\Request::create('/api/v1/campaigns/2', 'PUT', [
    'title' => 'CAMPAÑA TEST',
    'campaign_type_id' => 1,
    'scheduled_at' => '2026-06-20T10:00:00',
    'flyer_layout' => [
        'note' => ['x' => 999, 'y' => 888, 'scale' => 1, 'width' => 450]
    ]
]);

// Bypass auth
Auth::loginUsingId(1);

$response = app()->handle($request);
echo $response->getContent();
