/** Host serving library assets when no library asset host is configured. */
const LEGACY_LIBRARY_ASSET_HOST = 'https://cdn.assets.scratch.mit.edu';

// add by y.matsumoto.mw
const LOCAL_LIBRARY_ASSET_BASE = 'static/assets';
declare function require (id: string): unknown;
// ローカルに配置済みのファイル名一覧（拡張子付き）
const localAssetFiles = require('./local-library-assets.json') as string[];
const localAssetSet = new Set<string>(localAssetFiles);

// modified by y.matsumoto.mw for local asset
/**
 * Build the URL a library asset is fetched from, in the shape Scratch's asset service uses.
 * @param {string} assetId - the md5 of the asset.
 * @param {string} dataFormat - the asset's file extension.
 * @param {string} [host] - the host serving the assets, without a trailing slash.
 *   When omitted or empty, the public Scratch asset service is used.
 * @returns {string} - the URL to fetch the asset from.
 */
// export const buildLibraryAssetUrl = (assetId: string, dataFormat: string, host?: string): string => {
//     if (!host) {
//         return `${LEGACY_LIBRARY_ASSET_HOST}/internalapi/asset/${assetId}.${dataFormat}/get/`;
//     }
//     return `${host}/internalapi/asset/${assetId}.${dataFormat}/get/`;
// };
export const buildLibraryAssetUrl = (
    assetId: string,
    dataFormat: string,
    host?: string
): string => {
    const fileName = `${assetId}.${dataFormat}`;

    // 1. ローカルに存在すればローカル配信URLを優先
    if (localAssetSet.has(fileName)) {
        return `${LOCAL_LIBRARY_ASSET_BASE}/${fileName}`;
    }

    // 2. なければ従来通り host または LEGACY_LIBRARY_ASSET_HOST へフォールバック
    const targetHost = host || LEGACY_LIBRARY_ASSET_HOST;
    return `${targetHost}/internalapi/asset/${fileName}/get/`;
};
