<?php

namespace OpenEMR\Common\Twig;

use OpenEMR\Core\Kernel;
use OpenEMR\Core\OEGlobalsBag;
use Twig\Extension\AbstractExtension;
use Twig\TwigFunction;

/**
 * ViteExtension class for OpenEMR Modernization (WolfApp).
 * 
 * Bridges the legacy Twig templates with the modern Vite asset pipeline.
 */
class ViteExtension extends AbstractExtension
{
    private ?array $manifest = null;

    public function __construct(
        protected OEGlobalsBag $globals,
        protected ?Kernel $kernel = null
    ) {
    }

    public function getFunctions(): array
    {
        return [
            new TwigFunction('vite_assets', [$this, 'renderViteAssets'], ['is_safe' => ['html']]),
        ];
    }

    /**
     * Renders script and link tags for a Vite entry point.
     */
    public function renderViteAssets(string $entry): string
    {
        $isDev = $this->kernel ? $this->kernel->isDev() : false;
        
        // Try to find the absolute file root from various possible sources
        $fileroot = $this->globals->get('fileroot') 
                 ?? $this->globals->get('webserver_root') 
                 ?? (isset($GLOBALS['fileroot']) ? $GLOBALS['fileroot'] : null);
        
        if (!$fileroot && $this->globals->has('srcdir')) {
            $fileroot = dirname($this->globals->get('srcdir'));
        }

        $devModeFile = ($fileroot ? rtrim($fileroot, '/') : '') . '/public/dist/dev_mode.txt';
        $hasDevFile = $fileroot && file_exists($devModeFile);

        if ($isDev || $hasDevFile) {
             return $this->renderDevAssets($entry);
        }

        return $this->renderProdAssets($entry);
    }

    private function renderDevAssets(string $entry): string
    {
        // Try to determine the Vite host. Default to localhost, 
        // but allow override via globals if needed for Docker environments.
        $viteHost = $this->globals->get('vite_host', 'localhost');
        $baseUrl = "http://{$viteHost}:5173";
        $entryPath = "ui-modern/entries/{$entry}.tsx";

        return sprintf(
            '<script type="module">
                import RefreshRuntime from "%s/@react-refresh"
                RefreshRuntime.injectIntoGlobalHook(window)
                window.$RefreshReg$ = () => {}
                window.$RefreshSig$ = () => (type) => type
                window.__vite_plugin_react_preamble_installed__ = true
            </script>' . PHP_EOL .
            '<script type="module" src="%s/@vite/client"></script>' . PHP_EOL .
            '<script type="module" src="%s/%s"></script>',
            $baseUrl,
            $baseUrl,
            $baseUrl,
            $entryPath
        );
    }

    private function renderProdAssets(string $entry): string
    {
        $manifestPath = $this->globals->get('fileroot') . '/public/dist/.vite/manifest.json';
        
        if ($this->manifest === null) {
            if (!file_exists($manifestPath)) {
                return "<!-- Vite manifest not found at $manifestPath -->";
            }
            $this->manifest = json_decode(file_get_contents($manifestPath), true);
        }

        $entryKey = "ui-modern/entries/{$entry}.tsx";
        if (!isset($this->manifest[$entryKey])) {
            return "<!-- Vite entry $entryKey not found in manifest -->";
        }

        $item = $this->manifest[$entryKey];
        $webRoot = $this->globals->get('webroot');
        $distPath = "{$webRoot}/public/dist/";

        $html = '';

        // Inject CSS
        if (isset($item['css'])) {
            foreach ($item['css'] as $cssFile) {
                $html .= sprintf('<link rel="stylesheet" href="%s%s">' . PHP_EOL, $distPath, $cssFile);
            }
        }

        // Inject main JS
        $html .= sprintf('<script type="module" src="%s%s"></script>' . PHP_EOL, $distPath, $item['file']);

        // Inject imports (preloads)
        if (isset($item['imports'])) {
            foreach ($item['imports'] as $importKey) {
                $importItem = $this->manifest[$importKey];
                $html .= sprintf('<link rel="modulepreload" href="%s%s">' . PHP_EOL, $distPath, $importItem['file']);
            }
        }

        return $html;
    }
}
