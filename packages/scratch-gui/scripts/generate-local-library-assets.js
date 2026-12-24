const fs = require('fs');
const path = require('path');

// 実際のローカルアセット配置フォルダに合わせて変更
const ASSETS_DIR = path.resolve(__dirname, '../static/assets');
// legacy-library-asset-url.ts から import する出力先
const OUTPUT_FILE = path.resolve(__dirname, '../src/lib/local-library-assets.json');

// 対象拡張子（必要に応じて png / wav / jpg などを追加）
const ALLOWED_EXTS = new Set(['.svg', '.png', '.jpg', '.jpeg', '.wav', '.mp3']);

/**
 *
 */
const main = () => {
    if (!fs.existsSync(ASSETS_DIR)) {
        console.error(`Assets directory not found: ${ASSETS_DIR}`);
        process.exit(1);
    }

    const files = fs
        .readdirSync(ASSETS_DIR, {withFileTypes: true})
        .filter((entry) => entry.isFile())
        .map((entry) => entry.name)
        .filter((name) => {
            if (name.startsWith('.')) return false;
            const ext = path.extname(name).toLowerCase();
            return ALLOWED_EXTS.has(ext);
        })
        .sort((a, b) => a.localeCompare(b));

    fs.mkdirSync(path.dirname(OUTPUT_FILE), {recursive: true});
    fs.writeFileSync(OUTPUT_FILE, JSON.stringify(files, null, 2) + '\n', 'utf8');

    console.log(`Generated ${files.length} entries -> ${OUTPUT_FILE}`);
};

main();
