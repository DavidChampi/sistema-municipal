<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$posts = App\Models\Post::where('title', 'like', 'En Adopción:%')->get();
foreach($posts as $post) {
    $c = $post->content;
    $c = preg_replace('/Motivo:\s*$/m', '', $c);
    $c = preg_replace('/Descripción:\s*$/m', '', $c);
    $c = preg_replace('/Requisitos:\s*$/m', '', $c);
    $c = preg_replace('/Contacto:\s*(No especificado|958632312)?$/m', '', $c);
    $c = preg_replace('/^\s*[\r\n]/m', '', $c);
    $post->content = trim($c);
    $post->save();
    echo "Updated post {$post->id}\n";
}
