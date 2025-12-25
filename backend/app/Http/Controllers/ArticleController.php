<?php

namespace App\Http\Controllers;

use App\Models\Article;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ArticleController extends Controller
{
    public function index()
    {
        return Article::orderByDesc('created_at')->paginate(20);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'title' => 'required|string|max:255',
            'slug' => 'nullable|string|max:255',
            'content' => 'required|string',
            'source_url' => 'nullable|url',
            'references' => 'array',
            'version' => 'nullable|string|max:50',
        ]);

        $data['slug'] = $data['slug'] ?? Str::slug($data['title']);

        $article = Article::create($data);

        return response()->json($article, 201);
    }

    public function show(Article $article)
    {
        return $article;
    }

    public function update(Request $request, Article $article)
    {
        $data = $request->validate([
            'title' => 'sometimes|required|string|max:255',
            'slug' => 'sometimes|nullable|string|max:255',
            'content' => 'sometimes|required|string',
            'source_url' => 'sometimes|nullable|url',
            'references' => 'sometimes|array',
            'version' => 'sometimes|nullable|string|max:50',
        ]);

        if (array_key_exists('title', $data) && empty($data['slug'])) {
            $data['slug'] = Str::slug($data['title']);
        }

        $article->update($data);

        return $article->refresh();
    }

    public function destroy(Article $article)
    {
        $article->delete();

        return response()->json(null, 204);
    }
}
