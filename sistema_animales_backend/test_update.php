<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$campaign = App\Models\Campaign::find(2);
$campaign->update(['flyer_layout' => ['note' => ['x' => 10, 'y' => 20, 'scale' => 1]]]);

echo json_encode($campaign->fresh()->toArray(), JSON_PRETTY_PRINT);
