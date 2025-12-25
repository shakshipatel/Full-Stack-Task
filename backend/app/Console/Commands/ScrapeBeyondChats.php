<?php

namespace App\Console\Commands;

use App\Models\Article;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class ScrapeBeyondChats extends Command
{
    protected $signature = 'articles:scrape-beyondchats {--limit=5}';
    protected $description = 'Scrape oldest BeyondChats blog articles and store them locally';

    public function handle(): int
    {
        $url = 'https://beyondchats.com/blogs/';
        $limit = (int) $this->option('limit');

        $response = Http::get($url);

        if (! $response->successful()) {
            $this->error('Failed to fetch blogs page');
            return self::FAILURE;
        }

        $html = $response->body();
        $links = $this->extractLinks($html, $limit);

        foreach ($links as $link) {
            $this->info("Fetching {$link}");
            $articleResp = Http::get($link);
            if (! $articleResp->successful()) {
                $this->warn("Skip {$link}");
                continue;
            }
            $parsed = $this->extractArticle($articleResp->body(), $link);
            if (! $parsed) {
                $this->warn("No content for {$link}");
                continue;
            }

            Article::updateOrCreate(
                ['slug' => $parsed['slug']],
                [
                    'title' => $parsed['title'],
                    'content' => $parsed['content'],
                    'source_url' => $link,
                    'references' => [],
                    'version' => 'original',
                ]
            );
        }

        $this->info('Done');
        return self::SUCCESS;
    }

    private function extractLinks(string $html, int $limit): array
    {
        $doc = new \DOMDocument();
        libxml_use_internal_errors(true);
        $doc->loadHTML($html);
        libxml_clear_errors();
        $xpath = new \DOMXPath($doc);
        $nodes = $xpath->query('//a[@href]');

        $links = [];
        foreach ($nodes as $node) {
            $href = $node->getAttribute('href');
            if (! str_contains($href, '/blogs/')) {
                continue;
            }
            if (str_ends_with($href, '/blogs/') || str_contains($href, '?page=')) {
                continue;
            }
            $links[$href] = true;
        }

        $unique = array_keys($links);
        sort($unique);
        return array_slice($unique, 0, $limit);
    }

    private function extractArticle(string $html, string $link): ?array
    {
        $doc = new \DOMDocument();
        libxml_use_internal_errors(true);
        $doc->loadHTML($html);
        libxml_clear_errors();
        $xpath = new \DOMXPath($doc);

        $titleNode = $xpath->query('//h1')->item(0);
        $title = $titleNode?->textContent ?? null;
        if (! $title) {
            return null;
        }

        $paras = $xpath->query('//article//p');
        $texts = [];
        foreach ($paras as $p) {
            $text = trim($p->textContent);
            if ($text) {
                $texts[] = $text;
            }
        }

        if (empty($texts)) {
            return null;
        }

        return [
            'title' => $title,
            'slug' => Str::slug($title),
            'content' => implode("\n\n", $texts),
            'source_url' => $link,
        ];
    }
}
