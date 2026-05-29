<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$adoptions = App\Models\Adoption::with('animal')->get();
foreach($adoptions as $adoption) {
    $postType = DB::table('post_types')->where('name', 'Adopción')->first() ?? DB::table('post_types')->first();
    if ($postType) {
        $post = App\Models\Post::where('title', 'En Adopción: ' . $adoption->animal->name)->first();
        if ($post && $post->photos()->count() == 0) {
            $photoPath = $adoption->photo_url ?? ($adoption->animal->photos->count() > 0 ? $adoption->animal->photos->first()->path : null);
            if ($photoPath) {
                App\Models\PostPhoto::create([
                    'post_id' => $post->id,
                    'path' => $photoPath
                ]);
                echo "Added photo to post for " . $adoption->animal->name . "\n";
            }
        }
    }
}
