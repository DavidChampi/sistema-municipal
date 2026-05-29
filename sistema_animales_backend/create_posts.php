<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$adoptions = App\Models\Adoption::with('animal')->get();
foreach($adoptions as $adoption) {
    $postType = DB::table('post_types')->where('name', 'Adopción')->first() ?? DB::table('post_types')->first();
    if ($postType && !App\Models\Post::where('title', 'En Adopción: ' . $adoption->animal->name)->exists()) {
        $author_id = $adoption->adopter_id ?? App\Models\User::first()->id;
        App\Models\Post::create([
            'author_id' => $author_id,
            'post_type_id' => $postType->id,
            'title' => 'En Adopción: ' . $adoption->animal->name,
            'content' => "Motivo: " . $adoption->reason . "\nDescripción: " . $adoption->description . "\nRequisitos: " . $adoption->requirements . "\nContacto: " . $adoption->contact,
            'status' => 'PUBLISHED',
            'allow_comments' => true
        ]);
        echo "Created post for " . $adoption->animal->name . "\n";
    }
}
