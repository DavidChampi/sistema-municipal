<?php

namespace App\Http\Controllers;

use App\Models\Post;
use App\Models\LostNotice;
use App\Models\PostPhoto;
use App\Models\Animal;
use App\Models\AnimalHistory;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Gate;
class PostController extends Controller
{
    public function index(Request $request)
    {

        $user = auth('sanctum')->user();
        
        $posts = Post::with(['postType', 'author.roles', 'photos', 'lostNotice', 'comments' => fn($q) => $q->latest(), 'comments.user'])
            ->withCount('likes')
            ->when($user, function ($q) use ($user) {
                $q->withExists(['likes as is_liked' => function ($query) use ($user) {
                    $query->where('user_id', $user->id);
                }]);
            })
            ->when($request->post_type_id, fn($q) => $q->where('post_type_id', $request->post_type_id))
            ->when($request->status,       fn($q) => $q->where('status',       $request->status))
            ->when($request->author_id,    fn($q) => $q->where('author_id',    $request->author_id))
            ->when($request->search,       fn($q) => $q->where('title', 'like', "%{$request->search}%"))


            ->when(!$user || $user->hasRole('CITIZEN'), function ($q) use ($user) {
                $q->where(function ($query) use ($user) {
                    // Posts públicos   
                    $query->whereIn('status', ['PUBLISHED', 'FEATURED']);

                    if ($user) {
                        $query->orWhere('author_id', $user->id);
                    }
                });
            })


            ->orderByDesc('created_at')
            ->paginate(15);

        return response()->json($posts);
    }

    public function store(Request $request)
    {
        Gate::authorize('create', Post::class);
        $data = $request->validate([
            'post_type_id' => 'required|exists:post_types,id',
            'title'        => 'required|string|max:200',
            'content'      => 'nullable|string',
            'photos'       => 'nullable|array',
            'photos.*'     => 'string|max:500',
            // Campos adicionales si es aviso de pérdida
            'animal_id'    => 'required_if:is_lost_notice,true|nullable|exists:animals,id',
            'lost_at'      => 'required_if:is_lost_notice,true|nullable|date',
            'lost_location'=> 'required_if:is_lost_notice,true|nullable|string',
            'contact'      => 'nullable|string|max:150',
            'is_lost_notice' => 'sometimes|boolean',
            'allow_comments' => 'sometimes|boolean',
        ]);

        // A-10 FIX: Capture the transaction return value properly
        $post = DB::transaction(function () use ($data, $request) {
            $user = Auth::user();
            $initialStatus = 'PUBLISHED';

            $post = Post::create([
                'post_type_id' => $data['post_type_id'],
                'title'        => $data['title'],
                'content'      => $data['content'] ?? null,
                'author_id'    => $user->id,
                'status'       => $initialStatus,
                'allow_comments' => $data['allow_comments'] ?? true,
            ]);

            // Fotos del post
            if (! empty($data['photos'])) {
                PostPhoto::insert(array_map(fn($url) => [
                    'post_id'    => $post->id,
                    'path'       => $url,
                    'created_at' => now(),
                ], $data['photos']));
            }

            // Aviso de pérdida
            if ($request->boolean('is_lost_notice')) {
                LostNotice::create([
                    'post_id'       => $post->id,
                    'animal_id'     => $data['animal_id'],
                    'lost_at'       => $data['lost_at'],
                    'lost_location' => $data['lost_location'],
                    'contact'       => $data['contact'] ?? null,
                    'status'        => 'ACTIVE',
                ]);

                Animal::find($data['animal_id'])->update(['status' => 'LOST']);

                AnimalHistory::create([
                    'animal_id'   => $data['animal_id'],
                    'user_id'     => Auth::id(),
                    'change_type' => 'STATUS',
                    'description' => 'Animal reportado como perdido.',
                ]);
            }

            return $post;
        });

        // R-01/S-13 FIX: Use centralized notification service with chunked queries
        // Solo notificar si el post se publicó inmediatamente
        if ($post->status === 'PUBLISHED') {
            \App\Services\NotificationService::broadcastToActiveUsers(
                'Nueva Publicación: ' . mb_substr($post->title, 0, 40),
                'Revisa el muro para ver esta nueva actualización.',
                $post,
            );
        }

        return response()->json($post->load(['postType', 'photos', 'lostNotice']), 201);
    }

    public function show(Post $post)
    {
        $user = auth('sanctum')->user();
        
        $post->load(['postType', 'author.roles', 'photos', 'lostNotice.animal', 'comments.user'])
             ->loadCount('likes');
             
        if ($user) {
            $post->setAttribute('is_liked', $post->likes()->where('user_id', $user->id)->exists());
        }

        return response()->json($post);
    }

    public function update(Request $request, Post $post)
    {
        Gate::authorize('update', $post);
        $data = $request->validate([
            'title'   => 'sometimes|string|max:200',
            'content' => 'nullable|string',
            'photos'  => 'nullable|array',
            'photos.*'=> 'string|max:500',
            'allow_comments' => 'sometimes|boolean',
        ]);

        DB::transaction(function () use ($data, $post) {
            $post->update([
                'title'   => $data['title'] ?? $post->title,
                'content' => array_key_exists('content', $data) ? $data['content'] : $post->content,
                'allow_comments' => array_key_exists('allow_comments', $data) ? $data['allow_comments'] : $post->allow_comments,
            ]);

            if (array_key_exists('photos', $data)) {
                $post->photos()->delete();
                if (!empty($data['photos'])) {
                    PostPhoto::insert(array_map(fn($url) => [
                        'post_id'    => $post->id,
                        'path'       => $url,
                        'created_at' => now(),
                    ], $data['photos']));
                }
            }
        });

        return response()->json($post->fresh(['postType', 'photos']));
    }

    public function updateStatus(Request $request, Post $post)
    {
        Gate::authorize('updateStatus', $post);
        $request->validate([
            'status' => ['required', Rule::in(['DRAFT','PUBLISHED','DISABLED','FEATURED'])],
        ]);

        $oldStatus = $post->status;
        $post->update(['status' => $request->status]);

        if ($oldStatus !== 'PUBLISHED' && $request->status === 'PUBLISHED') {
            \App\Services\NotificationService::broadcastToActiveUsers(
                'Nueva Publicación: ' . mb_substr($post->title, 0, 40),
                'Revisa el muro para ver esta nueva actualización.',
                $post,
            );
        }

        return response()->json($post->fresh());
    }

    public function destroy(Post $post)
    {
        Gate::authorize('delete', $post);

        DB::transaction(function () use ($post) {
            $notice = $post->lostNotice;
            if ($notice && $notice->status === 'ACTIVE') {
                $notice->update(['status' => 'CLOSED']);
                if ($notice->animal) {
                    $notice->animal->update(['status' => 'ACTIVE']);
                    AnimalHistory::create([
                        'animal_id'   => $notice->animal_id,
                        'user_id'     => Auth::id(),
                        'change_type' => 'STATUS',
                        'description' => 'Aviso de pérdida eliminado. Animal devuelto al estado activo.',
                    ]);
                }
            }
            $post->delete();
        });

        return response()->json(['message' => 'Publicación eliminada correctamente.']);
    }

    /**
     * Marcar aviso de perdida como resuelto (animal encontrado).
     */
    public function resolveLostNotice(Request $request, Post $post)
    {
        Gate::authorize('resolveLostNotice', $post);
        $notice = $post->lostNotice;

        if (! $notice) {
            return response()->json(['message' => 'Este post no tiene aviso de pérdida.'], 404);
        }

        $request->validate([
            'status' => ['required', Rule::in(['FOUND','CLOSED'])],
        ]);

        DB::transaction(function () use ($request, $notice) {
            $notice->update(['status' => $request->status]);

            if ($request->status === 'FOUND') {
                $notice->animal->update(['status' => 'ACTIVE']);

                AnimalHistory::create([
                    'animal_id'   => $notice->animal_id,
                    'user_id'     => Auth::id(),
                    'change_type' => 'STATUS',
                    'description' => 'Animal reportado como encontrado.',
                ]);
            }
        });

        return response()->json($notice->fresh());
    }

    public function toggleLike(Post $post)
    {
        $user = Auth::user();
        $like = $post->likes()->where('user_id', $user->id)->first();

        if ($like) {
            $like->delete();
            $isLiked = false;
        } else {
            $post->likes()->create(['user_id' => $user->id]);
            $isLiked = true;
        }

        return response()->json([
            'likes_count' => $post->likes()->count(),
            'is_liked'    => $isLiked,
        ]);
    }
}