<?php

namespace Database\Seeders;

use App\Models\Article;
use Illuminate\Database\Seeder;

class ArticleSeeder extends Seeder
{
    public function run(): void
    {
        if (Article::count() > 0) {
            return;
        }

        $sample = [
            [
                'title' => 'Placeholder BeyondChats Article 1',
                'slug' => 'placeholder-beyondchats-1',
                'content' => 'Seed me with scraped BeyondChats content.',
                'source_url' => 'https://beyondchats.com/blogs',
                'references' => [],
                'version' => 'original',
            ],
        ];

        foreach ($sample as $row) {
            Article::create($row);
        }
    }
}
