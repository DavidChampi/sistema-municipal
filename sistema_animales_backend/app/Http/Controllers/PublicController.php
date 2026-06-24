<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Animal;
use App\Models\Adoption;
use App\Models\StrayAnimal;

class PublicController extends Controller
{
    public function stats()
    {
        // Cache these stats for 1 hour to avoid DB load on public homepage
        return cache()->remember('public_stats', 3600, function () {
            $users = User::count();
            $animals = Animal::count();
            $adoptions = Adoption::where('status', 'ADOPTED')->count();
            $strays = StrayAnimal::count();

            // Round to nearest ten for nicer display like "230+" if desired,
            // or just return exact and handle in frontend. We return exact.
            return response()->json([
                'users' => $users,
                'animals' => $animals,
                'adoptions' => $adoptions,
                'strays' => $strays
            ]);
        });
    }
}
