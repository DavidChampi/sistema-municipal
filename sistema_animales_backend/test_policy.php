<?php

require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$admin = \App\Models\User::find(1);
$animal = \App\Models\Animal::find(1);
echo 'Admin view: ' . (int)\Gate::forUser($admin)->check('view', $animal) . PHP_EOL;

$citizen = \App\Models\User::find(5);
echo 'Citizen view: ' . (int)\Gate::forUser($citizen)->check('view', $animal) . PHP_EOL;

$coordinator = \App\Models\User::find(4); // assuming 4 is coordinator
if($coordinator) {
    echo 'Coordinator view: ' . (int)\Gate::forUser($coordinator)->check('view', $animal) . PHP_EOL;
}
